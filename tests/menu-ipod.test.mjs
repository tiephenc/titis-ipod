import { test } from "node:test";
import assert from "node:assert/strict";
import { entreesMenu, lienAppli } from "../src/menu-ipod.js";

test("menu : les tops n'apparaissent que s'ils ont des données", () => {
  assert.deepEqual(entreesMenu({ artistes: [], albums: [] }).map((e) => e.vers), ["carrousel", "humeurs"]);
  const plein = entreesMenu({ artistes: [{}], albums: [{}] });
  assert.deepEqual(plein.map((e) => e.vers), ["carrousel", "humeurs", "artistes", "albums"]);
  assert.deepEqual(plein.map((e) => e.texte), ["playlists", "how do you feel?", "top artists", "top albums"]);
});

test("lien de l'appli Spotify déduit du lien web", () => {
  assert.equal(lienAppli("https://open.spotify.com/artist/abc123"), "spotify:artist:abc123");
  assert.equal(lienAppli("https://open.spotify.com/album/x9?si=1"), "spotify:album:x9");
  assert.equal(lienAppli("https://exemple.com/x"), "");
});
