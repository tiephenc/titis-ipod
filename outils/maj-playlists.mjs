// npm run maj : lit playlists.txt, récupère nom et pochette via l'oEmbed public
// de Spotify, puis écrit pochettes/<id>.jpg et donnees/playlists.js.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { lireListe, urlGrandePochette } from "./liste.js";

const racine = fileURLToPath(new URL("..", import.meta.url));
const chemin = (p) => racine + p;

async function telecharger(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const octets = Buffer.from(await r.arrayBuffer());
  if (octets.length < 1000 || octets[0] !== 0xff || octets[1] !== 0xd8) throw new Error("pochette non JPEG");
  return octets;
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
  return {
    id: e.id,
    titre: e.titre ?? info.title,
    titreSpotify: info.title,
    pochette: `pochettes/${e.id}.jpg`,
    lien: `https://open.spotify.com/playlist/${e.id}`,
    appli: `spotify:playlist:${e.id}`,
    image,
  };
}

const entrees = lireListe(await readFile(chemin("playlists.txt"), "utf8"));
const resultats = [];
let echecs = 0;
for (const e of entrees) {
  try {
    const p = await traiter(e);
    resultats.push(p);
    console.log(`✓ ${p.titre}`);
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
for (const p of resultats) await writeFile(chemin(p.pochette), p.image);
const donnees = resultats.map(({ image, ...reste }) => reste);
await writeFile(
  chemin("donnees/playlists.js"),
  "// Fichier généré par « npm run maj » à partir de playlists.txt : ne pas modifier à la main.\n" +
    "export default " + JSON.stringify(donnees, null, 2) + ";\n"
);
console.log(`${resultats.length} playlists écrites.`);
