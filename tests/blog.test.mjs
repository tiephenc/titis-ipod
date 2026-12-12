import { test } from "node:test";
import assert from "node:assert/strict";
import { compteur, dateBlog } from "../src/blog.js";

test("compteur honnête", () => {
  assert.equal(compteur(4), "004 posts");
  assert.equal(compteur(1), "001 post");
  assert.equal(compteur(1234), "1234 posts");
});

test("date du blog", () => {
  assert.equal(dateBlog("2026-12-12"), "dec 12, 2026");
});
