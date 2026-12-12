import { test } from "node:test";
import assert from "node:assert/strict";
import { extraireApercu } from "../outils/apercu-spotify.js";
import { formaterDuree, libelleTitres, resumerArtistes } from "../src/apercu.js";

const page = (entity) =>
  `<html><script id="__NEXT_DATA__" type="application/json">${JSON.stringify({
    props: { pageProps: { state: { data: { entity } } } },
  })}</script></html>`;

test("extraireApercu : nombre, durée totale, artistes par fréquence", () => {
  const a = extraireApercu(page({
    trackList: [
      { subtitle: "Laylow, Wit.", duration: 200000 },
      { subtitle: "Kali Uchis", duration: 100000 },
      { subtitle: "Laylow", duration: 60000 },
    ],
  }));
  assert.deepEqual(a, { titres: 3, dureeMs: 360000, artistes: ["Laylow", "Wit.", "Kali Uchis"] });
});

test("extraireApercu : playlist vide", () => {
  assert.deepEqual(extraireApercu(page({ trackList: [] })), { titres: 0, dureeMs: 0, artistes: [] });
});

test("extraireApercu : page illisible → null", () => {
  assert.equal(extraireApercu("<html>rien</html>"), null);
});

test("formaterDuree", () => {
  assert.equal(formaterDuree(9 * 60000 + 20000), "9 min");
  assert.equal(formaterDuree(30000), "1 min");
  assert.equal(formaterDuree(72 * 60000), "1 h 12 min");
  assert.equal(formaterDuree(120 * 60000), "2 h");
});

test("libelleTitres (affiché en anglais, comme les titres)", () => {
  assert.equal(libelleTitres(1), "1 track");
  assert.equal(libelleTitres(3), "3 tracks");
});

test("resumerArtistes", () => {
  assert.equal(resumerArtistes(["A", "B"]), "A, B");
  assert.equal(resumerArtistes(["A", "B", "C", "D", "E", "F"]), "A, B, C, D + 2 more");
});
