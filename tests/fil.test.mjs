import { test } from "node:test";
import assert from "node:assert/strict";
import { ECRANS, ecranDepuisAdresse } from "../src/fil.js";

test("le fil commence par le contact pro, puis l'iPod", () => {
  assert.deepEqual(ECRANS, ["contact", "ipod", "camescope", "tele", "telephone", "blog"]);
});

test("adresse : un écran connu, sinon le contact", () => {
  assert.equal(ecranDepuisAdresse("#tele"), "tele");
  assert.equal(ecranDepuisAdresse("#blog"), "blog");
  assert.equal(ecranDepuisAdresse(""), "contact");
  assert.equal(ecranDepuisAdresse("#nimporte"), "contact");
});
