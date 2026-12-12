import { test } from "node:test";
import assert from "node:assert/strict";
import { angleDepuis, creerCompteur, dansZoneMorte, creerGarde } from "../src/molette.js";

test("angleDepuis : 0 en haut, sens horaire positif", () => {
  assert.equal(angleDepuis(0, -10, 0, 0), 0);
  assert.equal(angleDepuis(10, 0, 0, 0), 90);
  assert.equal(angleDepuis(-10, 0, 0, 0), -90);
  assert.equal(angleDepuis(0, 10, 0, 0), 180);
});

test("compteur : crans entiers et reste cumulé", () => {
  const c = creerCompteur(30);
  c.debuter(0);
  assert.equal(c.avancer(29), 0);
  assert.equal(c.avancer(31), 1);
  assert.equal(c.avancer(95), 2);
});

test("compteur : recul", () => {
  const c = creerCompteur(30);
  c.debuter(0);
  assert.equal(c.avancer(-61), -2);
});

test("compteur : passage par ±180° sans saut", () => {
  const c = creerCompteur(30);
  c.debuter(170);
  assert.equal(c.avancer(-170), 0);
  assert.equal(c.avancer(-160), 1);
});

test("compteur : aller-retour ne produit pas de cran fantôme", () => {
  const c = creerCompteur(30);
  c.debuter(0);
  assert.equal(c.avancer(20), 0);
  assert.equal(c.avancer(0), 0);
  assert.equal(c.avancer(-20), 0);
  assert.equal(c.avancer(-35), -1);
});

test("zone morte : le centre de la molette ne compte pas", () => {
  assert.equal(dansZoneMorte(0, 5, 0, 0, 100), true);
  assert.equal(dansZoneMorte(0, 29, 0, 0, 100), true);
  assert.equal(dansZoneMorte(0, 31, 0, 0, 100), false);
});

test("garde : un second appui trop rapide est ignoré", () => {
  let t = 1000;
  const g = creerGarde(450, () => t);
  g.armer();
  t = 1200;
  assert.equal(g.ouvert(), false);
  t = 1460;
  assert.equal(g.ouvert(), true);
});
