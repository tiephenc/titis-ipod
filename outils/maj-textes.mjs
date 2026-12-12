// npm run textes : transforme textes/*.txt en donnees/textes.js (sans réseau).
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { lireTexte, trierTextes } from "./textes.js";

const racine = fileURLToPath(new URL("..", import.meta.url));
let fichiers = [];
try { fichiers = (await readdir(racine + "textes")).filter((f) => f.endsWith(".txt")); } catch {}
const textes = [];
for (const f of fichiers) {
  const t = lireTexte(f, await readFile(racine + "textes/" + f, "utf8"));
  if (t) textes.push(t);
  else if (f !== "LISEZMOI.txt") console.log(`· ignoré : ${f} (nom attendu : AAAA-MM-JJ-nom.txt)`);
}
await mkdir(racine + "donnees", { recursive: true });
await writeFile(
  racine + "donnees/textes.js",
  "// Fichier généré par « npm run textes » à partir de textes/ : ne pas modifier à la main.\n" +
    "export default " + JSON.stringify(trierTextes(textes), null, 2) + ";\n"
);
console.log(`✓ ${textes.length} textes`);
