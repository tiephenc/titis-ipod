import { test } from "node:test";
import assert from "node:assert/strict";
import { lireFlux } from "../outils/films.js";

const item = (titre, annee, note, date, affiche = "") => `<item>
  <title>${titre}, ${annee}</title>
  ${affiche ? `<description><![CDATA[ <p><img src="${affiche}"/></p> <p>avis</p> ]]></description>` : ""}
  <link>https://letterboxd.com/t1ephen/film/x/</link>
  <letterboxd:watchedDate>${date}</letterboxd:watchedDate>
  <letterboxd:filmTitle>${titre}</letterboxd:filmTitle>
  <letterboxd:filmYear>${annee}</letterboxd:filmYear>
  ${note == null ? "" : `<letterboxd:memberRating>${note}</letterboxd:memberRating>`}
</item>`;
const liste = `<item><title>Ma liste</title><link>https://letterboxd.com/t1ephen/list/a/</link></item>`;
const flux = (...items) => `<rss><channel>${items.join("")}</channel></rss>`;

test("lireFlux ne garde que les films vus", () => {
  const f = lireFlux(flux(item("The Odyssey", 2026, 3.5, "2026-11-15"), liste, item("Heat", 1995, null, "2026-10-01")));
  assert.equal(f.length, 2);
  assert.deepEqual(f[0], {
    titre: "The Odyssey", annee: "2026", note: 3.5, vuLe: "2026-11-15",
    lien: "https://letterboxd.com/t1ephen/film/x/", affiche: "",
  });
  assert.equal(f[1].note, null);
});

test("lireFlux décode entités et CDATA, sans interpréter le HTML", () => {
  const [a, b] = lireFlux(flux(item("Fast &amp; Furious &#39;7&#39;", 2015, 2, "2026-01-01"), item("<![CDATA[A <b>]]>", 2020, 4, "2026-01-02")));
  assert.equal(a.titre, "Fast & Furious '7'");
  assert.equal(b.titre, "A <b>");
});

test("lireFlux limite le nombre de films", () => {
  const f = lireFlux(flux(...[1, 2, 3, 4, 5, 6, 7].map((i) => item("F" + i, 2000, 3, "2026-01-0" + i))), 5);
  assert.equal(f.length, 5);
  assert.equal(f[0].titre, "F1");
});

test("lireFlux lit l'affiche du film, seulement depuis le site d'images de Letterboxd", () => {
  const ok = "https://a.ltrbxd.com/resized/film-poster/1/2/3-x-0-600-0-900-crop.jpg?v=1";
  const [a, b] = lireFlux(flux(item("A", 2020, 3, "2026-01-01", ok), item("B", 2020, 3, "2026-01-02", "https://exemple.com/x.jpg")));
  assert.equal(a.affiche, ok);
  assert.equal(b.affiche, "");
});
