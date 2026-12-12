import { test } from "node:test";
import assert from "node:assert/strict";
import { ouvrirPlaylist } from "../src/ouvrir.js";

const p = { appli: "spotify:playlist:AAA", lien: "https://open.spotify.com/playlist/AAA" };

function faux(visible) {
  const appels = [];
  let delai = null;
  ouvrirPlaylist(p, {
    aller: (u) => appels.push(u),
    estVisible: () => visible,
    attendre: (ms, f) => { delai = ms; f(); },
  });
  return { appels, delai };
}

test("page restée visible : l'appli puis le lien web en secours", () => {
  const { appels, delai } = faux(true);
  assert.deepEqual(appels, [p.appli, p.lien]);
  assert.equal(delai, 900);
});

test("page masquée (l'appli s'est ouverte) : pas de lien web", () => {
  assert.deepEqual(faux(false).appels, [p.appli]);
});

test("navigateur intégré d'Instagram : directement le lien web", () => {
  const appels = [];
  ouvrirPlaylist(p, {
    aller: (u) => appels.push(u),
    estVisible: () => true,
    attendre: (ms, f) => f(),
    ua: "Mozilla/5.0 (iPhone) Instagram 312.0.0",
  });
  assert.deepEqual(appels, [p.lien]);
});
