import { test } from "node:test";
import assert from "node:assert/strict";
import { lireTexte, trierTextes } from "../outils/textes.js";

test("lireTexte : titre, date, paragraphes avec retours simples conservés", () => {
  assert.deepEqual(lireTexte("2026-12-12-nuit.txt", "Titre\n\nligne 1\nligne 2\n\n\npara 2"), {
    date: "2026-12-12", slug: "nuit", titre: "Titre", paragraphes: ["ligne 1\nligne 2", "para 2"],
  });
});

test("lireTexte : fins de ligne Windows et lignes vides en tête", () => {
  const t = lireTexte("2026-01-02-a.txt", "\r\n  Mon titre \r\n\r\nun\r\ndeux\r\n");
  assert.equal(t.titre, "Mon titre");
  assert.deepEqual(t.paragraphes, ["un\ndeux"]);
});

test("lireTexte : nom de fichier invalide → null", () => {
  assert.equal(lireTexte("brouillon.txt", "x"), null);
  assert.equal(lireTexte("LISEZMOI.txt", "x"), null);
});

test("lireTexte : titre seul", () => {
  assert.deepEqual(lireTexte("2026-12-12-seul.txt", "Seul").paragraphes, []);
});

test("trierTextes : plus récent d'abord", () => {
  const l = trierTextes([{ date: "2026-11-01", slug: "b" }, { date: "2026-12-12", slug: "a" }]);
  assert.deepEqual(l.map((t) => t.date), ["2026-12-12", "2026-11-01"]);
});
