import { test } from "node:test";
import assert from "node:assert/strict";
import { entreesMenu } from "../src/menu-ipod.js";

test("menu : les tops n'apparaissent que s'ils ont des données", () => {
  assert.deepEqual(entreesMenu({ artistes: [], albums: [] }).map((e) => e.vers), ["carrousel", "humeurs"]);
  const plein = entreesMenu({ artistes: [{}], albums: [{}] });
  assert.deepEqual(plein.map((e) => e.vers), ["carrousel", "humeurs", "artistes", "albums"]);
  assert.deepEqual(plein.map((e) => e.texte), ["playlists", "how do you feel?", "top artists", "top albums"]);
});
