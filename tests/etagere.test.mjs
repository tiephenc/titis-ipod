import { test } from "node:test";
import assert from "node:assert/strict";
import { OBJETS, objetDepuisAdresse } from "../src/etagere.js";

test("les 5 objets, dans l'ordre", () => {
  assert.deepEqual(OBJETS, ["ipod", "camescope", "tele", "telephone", "blog"]);
});

test("objetDepuisAdresse", () => {
  assert.equal(objetDepuisAdresse("#tele"), "tele");
  assert.equal(objetDepuisAdresse("#blog"), "blog");
  assert.equal(objetDepuisAdresse(""), "ipod");
  assert.equal(objetDepuisAdresse("#nimporte"), "ipod");
});

test("pincement : rapprocher deux doigts de 30 % ouvre la vue d'ensemble", async () => {
  const { estPincement } = await import("../src/etagere.js");
  assert.equal(estPincement(200, 130), true);
  assert.equal(estPincement(200, 150), false);
  assert.equal(estPincement(200, 260), false);
  assert.equal(estPincement(0, 0), false);
});
