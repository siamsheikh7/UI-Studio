import assert from "node:assert/strict";
import test from "node:test";
import {
  createEmptyDesign,
  designSchema,
  upgradeDesignSchema,
} from "../dist/schemas/design.schema.js";

test("empty designs validate and support responsive breakpoints", () => {
  const design = createEmptyDesign();
  assert.equal(designSchema.safeParse(design).success, true);
  assert.equal(design.root.responsive["2xl"], undefined);
});

test("schema upgrades reject a target older than the design", () => {
  const design = createEmptyDesign();
  assert.equal(upgradeDesignSchema(design, "1.1.0").schemaVersion, "1.1.0");
  assert.throws(
    () => upgradeDesignSchema({ ...design, schemaVersion: "2.0.0" }, "1.9.9"),
    /ahead of target/
  );
});
