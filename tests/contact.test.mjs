import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { lienPro, MOTIFS, adresse } from "../src/contact.js";

test("e-mail pro : objet clair avec le motif et le nom", () => {
  const l = lienPro({ nom: "Ana B.", motif: "booking", message: "Hello & bye" });
  assert.ok(l.startsWith(`mailto:${adresse()}?subject=`));
  const sujet = decodeURIComponent(l.match(/subject=([^&]*)/)[1]);
  assert.equal(sujet, "[pro] booking — Ana B.");
  const corps = decodeURIComponent(l.match(/body=(.*)$/)[1]);
  assert.equal(corps, "Hello & bye\n\n— Ana B.");
});

test("sans nom ni motif connu : objet générique", () => {
  const sujet = decodeURIComponent(lienPro({ nom: " ", motif: "x", message: "" }).match(/subject=([^&]*)/)[1]);
  assert.equal(sujet, "[pro] other");
  assert.deepEqual(MOTIFS, ["collaboration", "booking", "press", "other"]);
});

test("adresse assemblée, jamais écrite d'un seul tenant", () => {
  assert.equal(adresse(), "tiephenchauvin" + "@" + "zohomail.eu");
  const source = readFileSync(new URL("../src/contact.js", import.meta.url), "utf8");
  assert.ok(!source.includes("tiephenchauvin" + "@" + "zohomail.eu"));
});
