import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { randomUUID } from "node:crypto";
import { app } from "../dist/app.js";
import {
  connectDB,
  disconnectDB,
  getDatabaseStatus,
} from "../dist/config/database.js";
import User from "../dist/models/user.model.js";
import { refreshCookieName } from "../dist/services/auth.service.js";

const email = `auth-test-${randomUUID()}@example.invalid`;
const initialPassword = "Initial-password-2026!";
const updatedPassword = "Updated-password-2026!";
let server;
let baseUrl;

before(async () => {
  await connectDB();
  assert.equal(
    getDatabaseStatus().status,
    "connected",
    "MongoDB must be connected to run authentication integration tests"
  );
  await User.init();
  await User.deleteMany({
    email: /^auth-test-[0-9a-f-]+@example\.invalid$/i,
  });
  server = createServer(app);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  baseUrl = `http://127.0.0.1:${address.port}/api/v1/auth`;
});

after(async () => {
  if (server?.listening) {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve()))
    );
  }
  await User.deleteOne({ email });
  await disconnectDB();
});

function cookieFrom(response) {
  const cookie = response.headers
    .getSetCookie()
    .find((header) => header.startsWith(`${refreshCookieName}=`));
  assert.ok(cookie, "expected refresh token cookie");
  return cookie.split(";", 1)[0];
}

async function post(path, body, cookie) {
  return fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(cookie ? { cookie } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

test("MongoDB-backed authentication lifecycle", async (t) => {
  await t.test("rejects malformed registration and public role assignment", async () => {
    const invalid = await post("/register", {
      name: "",
      email,
      password: "short",
    });
    assert.equal(invalid.status, 400);

    const roleAssignment = await post("/register", {
      name: "Test User",
      email,
      password: initialPassword,
      role: "admin",
    });
    assert.equal(roleAssignment.status, 400);
  });

  await t.test("registers once and never returns credential hashes", async () => {
    const response = await post("/register", {
      name: "  Auth Test User  ",
      email: email.toUpperCase(),
      password: initialPassword,
    });
    assert.equal(response.status, 201);

    const payload = await response.json();
    assert.equal(payload.data.user.name, "Auth Test User");
    assert.equal(payload.data.user.email, email);
    assert.equal(payload.data.user.role, "user");
    assert.equal(payload.data.user.isEmailVerified, false);
    assert.equal("passwordHash" in payload.data.user, false);
    assert.equal("refreshTokenHash" in payload.data.user, false);
    assert.equal("accessToken" in payload.data, false);
    assert.equal(response.headers.get("set-cookie"), null);

    const duplicate = await post("/register", {
      name: "Duplicate User",
      email,
      password: initialPassword,
    });
    assert.equal(duplicate.status, 409);
  });

  await t.test("logs in with generic credential failures and access JWT", async (loginTest) => {
    const invalid = await post("/login", {
      email,
      password: "Not-the-password-2026!",
    });
    assert.equal(invalid.status, 401);
    assert.equal((await invalid.json()).message, "Invalid email or password");

    const response = await post("/login", {
      email: email.toUpperCase(),
      password: initialPassword,
    });
    assert.equal(response.status, 200);
    const payload = await response.json();
    assert.equal(payload.data.user.email, email);
    assert.equal(typeof payload.data.accessToken, "string");
    assert.equal("refreshToken" in payload.data, false);
    assert.equal("passwordHash" in payload.data.user, false);

    const cookie = cookieFrom(response);
    assert.match(cookie, new RegExp(`^${refreshCookieName}=`));
    const setCookie = response.headers.getSetCookie().find((header) =>
      header.startsWith(`${refreshCookieName}=`)
    );
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Lax/i);
    assert.match(setCookie, /Path=\/api\/v1\/auth/i);

    const noToken = await fetch(`${baseUrl}/me`);
    assert.equal(noToken.status, 401);

    const me = await fetch(`${baseUrl}/me`, {
      headers: { authorization: `Bearer ${payload.data.accessToken}` },
    });
    assert.equal(me.status, 200);
    assert.equal((await me.json()).data.user.id, payload.data.user.id);

    const invalidToken = await fetch(`${baseUrl}/me`, {
      headers: { authorization: "Bearer not-a-jwt" },
    });
    assert.equal(invalidToken.status, 401);

    await loginTest.test("profile changes are limited to allowed fields", async () => {
      const profile = await fetch(`${baseUrl}/profile`, {
        method: "PATCH",
        headers: {
          authorization: `Bearer ${payload.data.accessToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          name: "Updated Test User",
          avatar: "https://example.invalid/avatar.png",
        }),
      });
      assert.equal(profile.status, 200);
      const updated = (await profile.json()).data.user;
      assert.equal(updated.name, "Updated Test User");
      assert.equal(updated.avatar, "https://example.invalid/avatar.png");
      assert.equal("passwordHash" in updated, false);

      const forbidden = await fetch(`${baseUrl}/profile`, {
        method: "PATCH",
        headers: {
          authorization: `Bearer ${payload.data.accessToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ role: "admin" }),
      });
      assert.equal(forbidden.status, 400);
    });

    const oldRefreshCookie = cookie;
    const refresh = await post("/refresh", undefined, oldRefreshCookie);
    assert.equal(refresh.status, 200);
    const refreshedPayload = await refresh.json();
    assert.equal(typeof refreshedPayload.data.accessToken, "string");
    const rotatedCookie = cookieFrom(refresh);
    assert.notEqual(rotatedCookie, oldRefreshCookie);

    const replay = await post("/refresh", undefined, oldRefreshCookie);
    assert.equal(replay.status, 401);

    await loginTest.test("password change invalidates refresh sessions", async () => {
      const badCurrentPassword = await fetch(`${baseUrl}/change-password`, {
        method: "PATCH",
        headers: {
          authorization: `Bearer ${refreshedPayload.data.accessToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          currentPassword: "Incorrect-password-2026!",
          newPassword: updatedPassword,
        }),
      });
      assert.equal(badCurrentPassword.status, 401);

      const changed = await fetch(`${baseUrl}/change-password`, {
        method: "PATCH",
        headers: {
          authorization: `Bearer ${refreshedPayload.data.accessToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          currentPassword: initialPassword,
          newPassword: updatedPassword,
        }),
      });
      assert.equal(changed.status, 200);

      const invalidated = await post("/refresh", undefined, rotatedCookie);
      assert.equal(invalidated.status, 401);
      const oldPasswordLogin = await post("/login", {
        email,
        password: initialPassword,
      });
      assert.equal(oldPasswordLogin.status, 401);
    });

    const newLogin = await post("/login", {
      email,
      password: updatedPassword,
    });
    assert.equal(newLogin.status, 200);
    const logoutCookie = cookieFrom(newLogin);
    const logout = await post("/logout", undefined, logoutCookie);
    assert.equal(logout.status, 200);
    assert.equal((await logout.json()).status, "success");
    assert.match(
      logout.headers.getSetCookie().join(";"),
      /Max-Age=0|Expires=/i
    );
    const afterLogout = await post("/refresh", undefined, logoutCookie);
    assert.equal(afterLogout.status, 401);
  });
});
