import { test } from "node:test";
import assert from "node:assert/strict";
import { lireTops } from "../outils/tops.js";

const img = (t) => [{ url: `https://i.scdn.co/${t}-640`, width: 640 }, { url: `https://i.scdn.co/${t}-300`, width: 300 }, { url: `https://i.scdn.co/${t}-64`, width: 64 }];
const artiste = (nom) => ({ name: nom, images: img(nom), external_urls: { spotify: `https://open.spotify.com/artist/${nom}` } });
const morceau = (album, type = "album") => ({
  album: { id: album, name: `Album ${album}`, album_type: type, images: img(album), artists: [{ name: `Art ${album}` }], external_urls: { spotify: `https://open.spotify.com/album/${album}` } },
});

test("artistes : nom, image moyenne, lien, dans l'ordre", () => {
  const { artistes } = lireTops({ artistes: [artiste("a"), artiste("b")], morceaux: [] });
  assert.deepEqual(artistes[0], { nom: "a", image: "https://i.scdn.co/a-300", lien: "https://open.spotify.com/artist/a" });
  assert.equal(artistes[1].nom, "b");
});

test("albums déduits des morceaux : les plus présents et les mieux classés d'abord, sans singles", () => {
  const { albums } = lireTops({ artistes: [], morceaux: [morceau("x"), morceau("y"), morceau("y"), morceau("s", "single")] });
  assert.deepEqual(albums.map((a) => a.titre), ["Album y", "Album x"]);
  assert.deepEqual(albums[0], { titre: "Album y", artiste: "Art y", image: "https://i.scdn.co/y-300", lien: "https://open.spotify.com/album/y" });
});

test("limites et données incomplètes", () => {
  const beaucoup = Array.from({ length: 20 }, (_, i) => artiste(`n${i}`));
  assert.equal(lireTops({ artistes: beaucoup, morceaux: [] }).artistes.length, 8);
  const sansImage = { name: "z", images: [], external_urls: { spotify: "https://open.spotify.com/artist/z" } };
  assert.equal(lireTops({ artistes: [sansImage], morceaux: [] }).artistes[0].image, "");
  const piege = { name: "p", images: [], external_urls: { spotify: "javascript:alert(1)" } };
  assert.equal(lireTops({ artistes: [piege], morceaux: [] }).artistes.length, 0);
});

test("album de l'année : le premier album des morceaux sur la plus longue période (~1 an), en grand format", () => {
  const { albumAnnee } = lireTops({ artistes: [], morceaux: [], morceauxAnnee: [morceau("v"), morceau("w"), morceau("v")] });
  assert.deepEqual(albumAnnee, { titre: "Album v", artiste: "Art v", image: "https://i.scdn.co/v-640", lien: "https://open.spotify.com/album/v" });
  assert.equal(lireTops({ artistes: [], morceaux: [] }).albumAnnee, null);
});
