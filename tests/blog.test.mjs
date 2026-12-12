import { test } from "node:test";
import assert from "node:assert/strict";
import { compteur, dateBlog, extrait } from "../src/blog.js";

test("compteur honnête", () => {
  assert.equal(compteur(4), "004 posts");
  assert.equal(compteur(1), "001 post");
  assert.equal(compteur(1234), "1234 posts");
});

test("date du blog", () => {
  assert.equal(dateBlog("2026-12-12"), "dec 12, 2026");
});

test("extrait : texte court intact, texte long coupé au mot", () => {
  assert.equal(extrait(["court"]), "court");
  const long = extrait(["mot ".repeat(60)], 40);
  assert.ok(long.length <= 41 && long.endsWith("…"));
  assert.ok(!long.includes("mo…"));
});
