import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import {
  connectDB,
  disconnectDB,
  getDatabaseStatus,
} from "../dist/config/database.js";
import { app } from "../dist/app.js";
import Project from "../dist/models/project.model.js";
import User from "../dist/models/user.model.js";
import { loginUser, registerUser } from "../dist/services/auth.service.js";

const fixtureEmails = [
  `project-test-${randomUUID()}@example.invalid`,
  `project-test-${randomUUID()}@example.invalid`,
];
const fixturePassword = "Project-test-password-2026!";
const fixtureUserIds = [];
let owner;
let otherUser;
let server;
let baseUrl;
let ownedProject;
let otherProject;
let secondProject;
let thirdProject;

before(async () => {
  await connectDB();
  assert.equal(
    getDatabaseStatus().status,
    "connected",
    "MongoDB must be connected to run project integration tests"
  );
  await User.init();
  await Project.init();

  owner = await createAuthenticatedFixture(fixtureEmails[0], "Project Owner");
  otherUser = await createAuthenticatedFixture(fixtureEmails[1], "Other Owner");

  server = createServer(app);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  baseUrl = `http://127.0.0.1:${address.port}/api/v1/projects`;
});

after(async () => {
  if (server?.listening) {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve()))
    );
  }
  if (getDatabaseStatus().status === "connected") {
    if (fixtureUserIds.length > 0) {
      await Project.deleteMany({ ownerId: { $in: fixtureUserIds } });
    }
    await User.deleteMany({ email: { $in: fixtureEmails } });
  }
  await disconnectDB();
});

async function createAuthenticatedFixture(email, name) {
  await registerUser({ name, email, password: fixturePassword });
  const session = await loginUser(email, fixturePassword);
  fixtureUserIds.push(session.user.id);
  return session;
}

function makeDesign(name) {
  return {
    id: randomUUID(),
    name,
    description: "",
    version: "1.0.0",
    schemaVersion: "1.0.0",
    root: { id: randomUUID(), type: "page" },
    registeredComponents: {},
    exportSettings: {
      target: "nextjs",
      includeComponents: true,
      minify: false,
    },
  };
}

async function request(path, { method = "GET", token, body } = {}) {
  return fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

test("authenticated project management and ownership lifecycle", async (t) => {
  await t.test("rejects all project operations without authentication", async () => {
    const list = await request("");
    assert.equal(list.status, 401);

    const create = await request("", {
      method: "POST",
      body: { name: "Unauthenticated" },
    });
    assert.equal(create.status, 401);

    const get = await request("/507f1f77bcf86cd799439011");
    assert.equal(get.status, 401);

    const update = await request("/507f1f77bcf86cd799439011", {
      method: "PATCH",
      body: { name: "Unauthenticated" },
    });
    assert.equal(update.status, 401);

    const remove = await request("/507f1f77bcf86cd799439011", {
      method: "DELETE",
    });
    assert.equal(remove.status, 401);
  });

  await t.test("creates projects with server-assigned ownership and defaults", async () => {
    const created = await request("", {
      method: "POST",
      token: owner.accessToken,
      body: {
        name: "Alpha Home",
        description: "Primary website",
        status: "ready",
        design: makeDesign("Alpha Design"),
        thumbnail: "/storage/images/alpha.png",
      },
    });
    assert.equal(created.status, 201);
    ownedProject = (await created.json()).data;
    assert.equal(ownedProject.ownerId, owner.user.id);
    assert.equal(ownedProject.name, "Alpha Home");
    assert.equal(ownedProject.status, "ready");
    assert.equal(ownedProject.design.name, "Alpha Design");
    assert.equal(ownedProject.thumbnail, "/storage/images/alpha.png");
    assert.equal(ownedProject.deletedAt, null);
    assert.equal("_id" in ownedProject, false);
    assert.equal("__v" in ownedProject, false);

    const defaulted = await request("", {
      method: "POST",
      token: owner.accessToken,
      body: { name: "Alpha Landing" },
    });
    assert.equal(defaulted.status, 201);
    secondProject = (await defaulted.json()).data;
    assert.equal(secondProject.status, "draft");
    assert.equal(secondProject.description, "");

    const third = await request("", {
      method: "POST",
      token: owner.accessToken,
      body: { name: "Alpha Blog", status: "draft" },
    });
    assert.equal(third.status, 201);
    thirdProject = (await third.json()).data;

    const foreign = await request("", {
      method: "POST",
      token: otherUser.accessToken,
      body: { name: "Beta Site", status: "failed" },
    });
    assert.equal(foreign.status, 201);
    otherProject = (await foreign.json()).data;
    assert.equal(otherProject.ownerId, otherUser.user.id);

    const reassignment = await request("", {
      method: "POST",
      token: owner.accessToken,
      body: { name: "Injected Owner", ownerId: otherUser.user.id },
    });
    assert.equal(reassignment.status, 400);
  });

  await t.test("lists and retrieves only projects owned by the caller", async () => {
    const list = await request("", { token: owner.accessToken });
    assert.equal(list.status, 200);
    const payload = await list.json();
    assert.equal(payload.pagination.total, 3);
    assert.ok(payload.data.every((project) => project.ownerId === owner.user.id));
    assert.ok(!payload.data.some((project) => project.id === otherProject.id));

    const ownProject = await request(`/${ownedProject.id}`, {
      token: owner.accessToken,
    });
    assert.equal(ownProject.status, 200);
    assert.equal((await ownProject.json()).data.id, ownedProject.id);

    const foreignProject = await request(`/${otherProject.id}`, {
      token: owner.accessToken,
    });
    assert.equal(foreignProject.status, 404);
  });

  await t.test("updates only editable fields on owned projects", async () => {
    const updatedDesign = makeDesign("Updated Alpha Design");
    const response = await request(`/${ownedProject.id}`, {
      method: "PATCH",
      token: owner.accessToken,
      body: {
        description: "Updated description",
        design: updatedDesign,
        thumbnail: null,
      },
    });
    assert.equal(response.status, 200);
    const updated = (await response.json()).data;
    assert.equal(updated.description, "Updated description");
    assert.equal(updated.design.name, "Updated Alpha Design");
    assert.equal(updated.thumbnail, null);

    const foreignUpdate = await request(`/${otherProject.id}`, {
      method: "PATCH",
      token: owner.accessToken,
      body: { name: "Stolen project" },
    });
    assert.equal(foreignUpdate.status, 404);

    for (const body of [
      { ownerId: otherUser.user.id },
      { createdAt: new Date().toISOString() },
      { updatedAt: new Date().toISOString() },
      { deletedAt: null },
      { $set: { name: "Injected update" } },
      {},
    ]) {
      const invalid = await request(`/${ownedProject.id}`, {
        method: "PATCH",
        token: owner.accessToken,
        body,
      });
      assert.equal(invalid.status, 400);
    }
  });

  await t.test("rejects malformed IDs and invalid project data", async () => {
    for (const [path, method, body] of [
      ["/not-an-object-id", "GET"],
      ["/not-an-object-id", "PATCH", { name: "Valid name" }],
      ["/not-an-object-id", "DELETE"],
    ]) {
      const response = await request(path, {
        method,
        token: owner.accessToken,
        body,
      });
      assert.equal(response.status, 400);
    }

    for (const body of [
      { name: "   " },
      { name: "X".repeat(121) },
      { name: "Bad status", status: "published" },
      { name: "Bad design", design: { id: "invalid", root: { type: "unknown" } } },
      { name: "Bad thumbnail", thumbnail: "javascript:alert(1)" },
      { name: "Injected operator", $set: { name: "injected" } },
    ]) {
      const response = await request("", {
        method: "POST",
        token: owner.accessToken,
        body,
      });
      assert.equal(response.status, 400);
    }
  });

  await t.test("supports pagination, name search, status filters and sorting", async () => {
    const firstPage = await request("?page=1&limit=1&sortBy=updatedAt&sortOrder=asc", {
      token: owner.accessToken,
    });
    assert.equal(firstPage.status, 200);
    const first = await firstPage.json();
    assert.equal(first.pagination.page, 1);
    assert.equal(first.pagination.limit, 1);
    assert.equal(first.pagination.total, 3);
    assert.equal(first.pagination.totalPages, 3);
    assert.equal(first.data.length, 1);

    const secondPage = await request("?page=2&limit=1&sortBy=updatedAt&sortOrder=asc", {
      token: owner.accessToken,
    });
    const second = await secondPage.json();
    assert.equal(second.pagination.page, 2);
    assert.notEqual(first.data[0].id, second.data[0].id);

    const searched = await request("?search=Alpha", { token: owner.accessToken });
    assert.equal((await searched.json()).pagination.total, 3);

    const byStatus = await request("?status=ready", { token: owner.accessToken });
    const statusPayload = await byStatus.json();
    assert.equal(statusPayload.pagination.total, 1);
    assert.equal(statusPayload.data[0].id, ownedProject.id);

    const invalidFilter = await request("?status=%24ne", {
      token: owner.accessToken,
    });
    assert.equal(invalidFilter.status, 400);
  });

  await t.test("soft-deletes owned projects and excludes them from normal queries", async () => {
    const removed = await request(`/${ownedProject.id}`, {
      method: "DELETE",
      token: owner.accessToken,
    });
    assert.equal(removed.status, 200);
    assert.equal((await removed.json()).data, null);

    const stored = await Project.findById(ownedProject.id).lean();
    assert.ok(stored?.deletedAt instanceof Date);

    const retrieval = await request(`/${ownedProject.id}`, {
      token: owner.accessToken,
    });
    assert.equal(retrieval.status, 404);

    const listing = await request("", { token: owner.accessToken });
    const listPayload = await listing.json();
    assert.equal(listPayload.pagination.total, 2);
    assert.ok(!listPayload.data.some((project) => project.id === ownedProject.id));

    const foreignDelete = await request(`/${otherProject.id}`, {
      method: "DELETE",
      token: owner.accessToken,
    });
    assert.equal(foreignDelete.status, 404);
    const otherOwnerList = await request("", { token: otherUser.accessToken });
    assert.equal((await otherOwnerList.json()).pagination.total, 1);
  });
});
