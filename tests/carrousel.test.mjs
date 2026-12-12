import { test } from "node:test";
import assert from "node:assert/strict";
import { borner, placement } from "../src/carrousel.js";

test("borner ne boucle pas", () => {
  assert.equal(borner(-1, 7), 0);
  assert.equal(borner(9, 7), 6);
  assert.equal(borner(3, 7), 3);
});

test("placement : pochette centrale", () => {
  assert.deepEqual(placement(0), { x: 0, rotation: 0, echelle: 1, z: 10, opacite: 1 });
});

test("placement : voisines tournées vers le centre", () => {
  assert.ok(placement(1).x > 0);
  assert.equal(placement(1).rotation, -55);
  assert.ok(placement(-1).x < 0);
  assert.equal(placement(-1).rotation, 55);
  assert.equal(placement(1).echelle, 0.62);
});

test("placement : profondeur et disparition", () => {
  assert.ok(placement(2).z < placement(1).z);
  assert.ok(placement(2).x > placement(1).x);
  assert.equal(placement(4).opacite, 0);
  assert.ok(placement(3).opacite > 0);
});
