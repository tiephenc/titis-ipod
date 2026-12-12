import { test } from "node:test";
import assert from "node:assert/strict";
import { OBJETS, objetDepuisAdresse, estGlissementFermeture } from "../src/pile.js";

test("les 5 objets, dans l'ordre", () => {
  assert.deepEqual(OBJETS, ["ipod", "camescope", "tele", "telephone", "blog"]);
});

test("adresse : un objet connu, sinon l'accueil (null)", () => {
  assert.equal(objetDepuisAdresse("#tele"), "tele");
  assert.equal(objetDepuisAdresse("#blog"), "blog");
  assert.equal(objetDepuisAdresse(""), null);
  assert.equal(objetDepuisAdresse("#nimporte"), null);
});

test("glisser la barre vers le bas d'au moins 70 px referme l'objet", () => {
  assert.equal(estGlissementFermeture(80, 10), true);
  assert.equal(estGlissementFermeture(50, 5), false);
  assert.equal(estGlissementFermeture(-90, 0), false);
  assert.equal(estGlissementFermeture(90, 120), false); // geste surtout horizontal
});
