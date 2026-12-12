import { test } from "node:test";
import assert from "node:assert/strict";
import { etoiles, dateTeletexte, CHAINES } from "../src/tele.js";

test("étoiles", () => {
  assert.equal(etoiles(3.5), "★★★½");
  assert.equal(etoiles(5), "★★★★★");
  assert.equal(etoiles(0.5), "½");
  assert.equal(etoiles(null), "");
});

test("date télétexte", () => {
  assert.equal(dateTeletexte("2026-12-10"), "10/12");
});

test("deux onglets : films et séries", () => {
  assert.deepEqual(CHAINES.map((c) => c.id), ["films", "series"]);
  assert.equal(CHAINES[0].lien, "https://letterboxd.com/t1ephen/");
  assert.equal(CHAINES[1].lien, "https://bingers.app/@tiephenchauvin");
});
