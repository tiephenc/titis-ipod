// npm run series : lit la page publique Bingers et écrit donnees/series.js.
import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { lireProfil } from "./bingers.js";

const racine = fileURLToPath(new URL("..", import.meta.url));
try {
  const r = await fetch("https://bingers.app/@titii", { headers: { "User-Agent": "Mozilla/5.0 (titi site)" } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const series = lireProfil(await r.text(), 5);
  if (!series.length) throw new Error("aucune série lue (page modifiée ?)");
  await mkdir(racine + "donnees", { recursive: true });
  await writeFile(
    racine + "donnees/series.js",
    "// Fichier généré par « npm run series » (page publique Bingers) : ne pas modifier à la main.\n" +
      "export default " + JSON.stringify(series, null, 2) + ";\n"
  );
  console.log(`✓ ${series.length} séries`);
} catch (err) {
  console.log(`✗ Bingers : ${err.message} (donnees/series.js conservé)`);
  process.exitCode = 1;
}
