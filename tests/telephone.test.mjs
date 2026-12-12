import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { adresse, lienMail } from "../src/telephone.js";

test("adresse assemblée", () => {
  assert.equal(adresse(), "tiephenchauvin" + "@" + "zohomail.eu");
});

test("lien mailto", () => {
  const l = lienMail("salut & bye");
  assert.ok(l.startsWith("mailto:" + adresse() + "?subject=from%20titi's%20site"));
  assert.ok(l.includes("body=salut%20%26%20bye"));
});

test("l'adresse n'est jamais écrite d'un seul tenant", () => {
  const source = readFileSync(new URL("../src/telephone.js", import.meta.url), "utf8");
  assert.ok(!source.includes("tiephenchauvin" + "@" + "zohomail.eu"));
});
