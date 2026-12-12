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
