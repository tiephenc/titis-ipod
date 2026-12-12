import { test } from "node:test";
import assert from "node:assert/strict";
import { ouvrirPlaylist } from "../src/ouvrir.js";

test("toujours le lien web, en un seul temps : rien ne s'ouvre après un « Cancel »", () => {
  const appels = [];
  ouvrirPlaylist({ lien: "https://open.spotify.com/playlist/AAA" }, { aller: (u) => appels.push(u) });
  assert.deepEqual(appels, ["https://open.spotify.com/playlist/AAA"]);
});

test("un lien qui n'est pas Spotify n'est pas suivi", () => {
  const appels = [];
  ouvrirPlaylist({ lien: "javascript:alert(1)" }, { aller: (u) => appels.push(u) });
  assert.deepEqual(appels, []);
});
