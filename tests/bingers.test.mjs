import { test } from "node:test";
import assert from "node:assert/strict";
import { lireProfil } from "../outils/bingers.js";

const carte = (slug, titre, info) =>
  `<li><a href="/t/${slug}" class="group/poster"><span class="block"><img src="x.jpg" alt=""/></span><span class="mt-2 line-clamp-2 font-semibold">${titre}</span><span class="block text-[13px]">${info}</span></a></li>`;

const page = `<h2 id="shows-heading">Shows</h2><ul>${carte("from-2022", "FROM", "Series · 2022")}${carte("s-x", "S&amp;X", "Series · 2026")}${carte("c", "Chainsaw Man", "Series · 2022")}</ul>
<h2 id="favorite-shows-heading">Favorite shows</h2><ul>${carte("c", "Chainsaw Man", "Series · 2022")}</ul>
<h2 id="movies-heading">Movies</h2><ul>${carte("odyssey", "The Odyssey", "Movie · 2026")}</ul>`;

test("lit les séries, dans l'ordre, sans les films", () => {
  assert.deepEqual(lireProfil(page, 5), [
    { titre: "FROM", annee: "2022", lien: "https://bingers.app/t/from-2022", favori: false },
    { titre: "S&X", annee: "2026", lien: "https://bingers.app/t/s-x", favori: false },
    { titre: "Chainsaw Man", annee: "2022", lien: "https://bingers.app/t/c", favori: true },
  ]);
});

test("max limite, page sans séries : liste vide", () => {
  assert.equal(lireProfil(page, 2).length, 2);
  assert.deepEqual(lireProfil("<html>Not found</html>"), []);
});
