// npm run films : lit le flux RSS public Letterboxd et écrit donnees/films.js.
import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { lireFlux } from "./films.js";

const racine = fileURLToPath(new URL("..", import.meta.url));
try {
  const r = await fetch("https://letterboxd.com/t1ephen/rss/", { headers: { "User-Agent": "Mozilla/5.0 (titi site)" } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const films = lireFlux(await r.text(), 5);
  await mkdir(racine + "donnees", { recursive: true });
  await writeFile(
    racine + "donnees/films.js",
    "// Fichier généré par « npm run films » (flux Letterboxd) : ne pas modifier à la main.\n" +
      "export default " + JSON.stringify(films, null, 2) + ";\n"
  );
  console.log(`✓ ${films.length} films`);
} catch (err) {
  console.log(`✗ Letterboxd : ${err.message} (donnees/films.js conservé)`);
  process.exitCode = 1;
}
