import { test } from "node:test";
import assert from "node:assert/strict";
import { etoiles, dateTeletexte, CHAINES, chaineVoisine } from "../src/tele.js";

test("étoiles", () => {
  assert.equal(etoiles(3.5), "★★★½");
  assert.equal(etoiles(5), "★★★★★");
  assert.equal(etoiles(0.5), "½");
  assert.equal(etoiles(null), "");
});

test("date télétexte", () => {
  assert.equal(dateTeletexte("2026-12-10"), "10/12");
});

test("CH+ et CH− bouclent", () => {
  assert.equal(CHAINES.length, 2);
  assert.equal(chaineVoisine(0, 1), 1);
  assert.equal(chaineVoisine(1, 1), 0);
  assert.equal(chaineVoisine(0, -1), 1);
});
