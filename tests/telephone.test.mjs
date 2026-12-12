import { test } from "node:test";
import assert from "node:assert/strict";
import { LIEN_DM, REPERTOIRE } from "../src/telephone.js";

test("le petit téléphone mène aux DM Instagram de @tiephen_", () => {
  assert.equal(LIEN_DM, "https://ig.me/m/tiephen_");
});

test("le répertoire liste mes comptes, avec des liens sûrs", () => {
  const liens = REPERTOIRE.map((c) => c.lien);
  for (const attendu of [
    "https://www.instagram.com/flashedbytiti",
    "https://www.tiktok.com/@tiephen_",
    "https://letterboxd.com/t1ephen/",
    "https://bingers.app/@titii",
    "#contact",
  ]) assert.ok(liens.includes(attendu), attendu);
  for (const c of REPERTOIRE) {
    assert.ok(c.nom && c.detail);
    assert.match(c.lien, /^(https:\/\/|#)/);
  }
});
