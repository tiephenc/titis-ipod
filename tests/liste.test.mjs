import { test } from "node:test";
import assert from "node:assert/strict";
import { idDepuisUrl, lireListe, urlGrandePochette } from "../outils/liste.js";

test("idDepuisUrl extrait l'identifiant sans le paramètre si", () => {
  assert.equal(
    idDepuisUrl("https://open.spotify.com/playlist/47DaawN6lV9FMlPZS1AlAK?si=d2ce4f60c40e4c0b"),
    "47DaawN6lV9FMlPZS1AlAK"
  );
  assert.equal(idDepuisUrl("https://exemple.fr"), null);
});

test("lireListe ignore commentaires et lignes vides, titre optionnel", () => {
  const l = lireListe(
    "# commentaire\n\nhttps://open.spotify.com/playlist/AAA111 | late night\nhttps://open.spotify.com/playlist/BBB222"
  );
  assert.equal(l.length, 2);
  assert.deepEqual(l[0], { id: "AAA111", url: "https://open.spotify.com/playlist/AAA111", titre: "late night" });
  assert.equal(l[1].id, "BBB222");
  assert.equal(l[1].titre, null);
});

test("lireListe accepte les fins de ligne Windows", () => {
  const l = lireListe("https://open.spotify.com/playlist/AAA111 | a\r\nhttps://open.spotify.com/playlist/BBB222 | b\r\n");
  assert.deepEqual(l.map((e) => e.titre), ["a", "b"]);
});

test("lireListe signale le numéro de la ligne invalide", () => {
  assert.throws(() => lireListe("ligne invalide"), /ligne 1/);
});

test("urlGrandePochette demande la taille 640 px", () => {
  assert.equal(
    urlGrandePochette("https://i.scdn/image/ab67706c0000da84abc"),
    "https://i.scdn/image/ab67706c0000bebbabc"
  );
  assert.equal(urlGrandePochette("https://i.scdn/image/autre"), "https://i.scdn/image/autre");
});
