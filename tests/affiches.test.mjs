import { test } from "node:test";
import assert from "node:assert/strict";
import { etoiles, dateCourte, ONGLETS, lienSur } from "../src/affiches.js";

test("étoiles", () => {
  assert.equal(etoiles(3.5), "★★★½");
  assert.equal(etoiles(5), "★★★★★");
  assert.equal(etoiles(0.5), "½");
  assert.equal(etoiles(null), "");
});

test("date courte", () => {
  assert.equal(dateCourte("2026-12-10"), "dec 10");
  assert.equal(dateCourte(""), "");
});

test("deux onglets : films (Letterboxd) et séries (Bingers)", () => {
  assert.deepEqual(ONGLETS.map((o) => o.id), ["films", "series"]);
  assert.equal(ONGLETS[0].lien, "https://letterboxd.com/t1ephen/");
  assert.equal(ONGLETS[1].lien, "https://bingers.app/@titii");
});

test("liens et affiches : seulement les sites attendus", () => {
  assert.equal(lienSur("https://letterboxd.com/t1ephen/film/x/", /^https:\/\/letterboxd\.com\//, "repli"), "https://letterboxd.com/t1ephen/film/x/");
  assert.equal(lienSur("javascript:alert(1)", /^https:\/\/letterboxd\.com\//, "repli"), "repli");
});
