// npm run maj : lit playlists.txt, récupère nom et pochette via l'oEmbed public
// de Spotify et l'aperçu (titres, durée, artistes) via le lecteur intégré,
// puis écrit pochettes/<id>.<format> et donnees/playlists.js.
import { readFile, writeFile, mkdir, readdir, unlink } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { lireListe, urlGrandePochette, formatImage } from "./liste.js";
import { extraireApercu } from "./apercu-spotify.js";

const racine = fileURLToPath(new URL("..", import.meta.url));
const chemin = (p) => racine + p;

async function telecharger(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const octets = Buffer.from(await r.arrayBuffer());
  const format = formatImage(octets);
  if (octets.length < 1000 || !format) throw new Error("pochette illisible");
  return { octets, format };
}

async function traiter(e) {
  const r = await fetch("https://open.spotify.com/oembed?url=" + encodeURIComponent(e.url));
  if (!r.ok) throw new Error(`oEmbed HTTP ${r.status}`);
  const info = await r.json();
  if (!info.thumbnail_url) throw new Error("pas de pochette dans la réponse");
  let image;
  try {
    image = await telecharger(urlGrandePochette(info.thumbnail_url));
  } catch {
    image = await telecharger(info.thumbnail_url);
  }
  let apercu = null;
  try {
    const page = await fetch(`https://open.spotify.com/embed/playlist/${e.id}`);
    if (page.ok) apercu = extraireApercu(await page.text());
  } catch {}
  return {
    id: e.id,
    titre: e.titre ?? info.title,
    titreSpotify: info.title,
    humeur: e.humeur, // null : la playlist n'est pas proposée au lancement
    pochette: `pochettes/${e.id}.${image.format}`,
    lien: `https://open.spotify.com/playlist/${e.id}`,
    appli: `spotify:playlist:${e.id}`,
    apercu,
    image,
  };
}

const entrees = lireListe(await readFile(chemin("playlists.txt"), "utf8"));
// Aperçus déjà connus : gardés si Spotify ne répond pas cette fois-ci.
let anciens = [];
try { anciens = (await import(new URL("../donnees/playlists.js?" + Date.now(), import.meta.url))).default; } catch {}
const ancienApercu = (id) => anciens.find((a) => a.id === id)?.apercu ?? null;
let apercusManquants = 0;
const resultats = [];
let echecs = 0;
for (const e of entrees) {
  try {
    const p = await traiter(e);
    if (!p.apercu) {
      apercusManquants++;
      p.apercu = ancienApercu(p.id);
    }
    resultats.push(p);
    console.log(`✓ ${p.titre}` + (p.apercu ? ` (${p.apercu.titres} titres)` : " (aperçu indisponible)"));
  } catch (err) {
    echecs++;
    console.log(`✗ ${e.url} : ${err.message}`);
  }
}

if (echecs) {
  console.log(`${echecs} playlist(s) en échec : donnees/playlists.js n'a pas été modifié.`);
  process.exit(1);
}

await mkdir(chemin("pochettes"), { recursive: true });
await mkdir(chemin("donnees"), { recursive: true });
for (const p of resultats) await writeFile(chemin(p.pochette), p.image.octets);
// Supprime les pochettes qui ne servent plus (playlist retirée, format changé).
const utiles = new Set(resultats.map((p) => p.pochette.slice("pochettes/".length)));
for (const f of await readdir(chemin("pochettes"))) if (!utiles.has(f)) await unlink(chemin("pochettes/" + f));
const donnees = resultats.map(({ image, ...reste }) => reste);
await writeFile(
  chemin("donnees/playlists.js"),
  "// Fichier généré par « npm run maj » à partir de playlists.txt : ne pas modifier à la main.\n" +
    "export default " + JSON.stringify(donnees, null, 2) + ";\n"
);
console.log(`${resultats.length} playlists écrites.`);
if (apercusManquants) {
  console.log(`⚠ ${apercusManquants} aperçu(s) illisible(s) : les précédents sont conservés. Spotify a peut-être changé sa page.`);
  process.exitCode = 2;
}
