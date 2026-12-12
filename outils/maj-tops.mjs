// npm run tops : lit mes artistes et morceaux les plus écoutés sur Spotify (4 dernières semaines,
// calculées par Spotify) et mes morceaux des 6 derniers mois pour l'album de l'année
// (la période « long_term » de Spotify couvre plusieurs années : elle ne convient pas)
// et écrit donnees/tops.js. Secrets : SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET,
// SPOTIFY_REFRESH_TOKEN (posés une fois par « npm run spotify:autoriser »).
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { lireTops } from "./tops.js";

const racine = fileURLToPath(new URL("..", import.meta.url));
const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: jeton } = process.env;

async function jetonAcces() {
  const r = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: jeton }),
  });
  if (!r.ok) throw new Error(`jeton refusé (HTTP ${r.status}) : autorisation à refaire ?`);
  return (await r.json()).access_token;
}

async function page(acces, type, offset, periode) {
  const url = `https://api.spotify.com/v1/me/top/${type}?time_range=${periode}&limit=10&offset=${offset}`;
  for (let essai = 0; essai < 3; essai++) {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${acces}` } });
    if (r.ok) return (await r.json()).items ?? [];
    if (r.status < 500 && r.status !== 429) throw new Error(`${type} : HTTP ${r.status}`);
    await new Promise((ok) => setTimeout(ok, 1500 * (essai + 1)));
  }
  throw new Error(`${type} : Spotify indisponible`);
}

// Par pages de 10, une à la fois (les applis personnelles sont limitées) ;
// si une page suivante échoue, on garde ce qui a déjà été lu.
async function lire(acces, type, pages, periode = "short_term") {
  const tout = [];
  for (let k = 0; k < pages; k++) {
    let items;
    try { items = await page(acces, type, k * 10, periode); } catch (err) { if (!tout.length) throw err; console.log(`  (${type} : ${err.message}, ${tout.length} gardés)`); break; }
    tout.push(...items);
    if (items.length < 10) break;
  }
  return tout;
}

if (!(id && secret && jeton)) {
  console.log("Tops Spotify pas encore configurés (secrets absents) : donnees/tops.js conservé.");
} else {
  try {
    const acces = await jetonAcces();
    const artistes = await lire(acces, "artists", 1);
    let morceaux = [];
    try { morceaux = await lire(acces, "tracks", 5); } catch (err) { console.log(`  (albums non mis à jour : ${err.message})`); }
    let morceauxAnnee = [];
    try { morceauxAnnee = await lire(acces, "tracks", 5, "medium_term"); } catch (err) { console.log(`  (album de l'année non mis à jour : ${err.message})`); }
    const tops = lireTops({ artistes, morceaux, morceauxAnnee });
    if (!tops.artistes.length && !tops.albums.length) throw new Error("classement vide");
    await writeFile(
      racine + "donnees/tops.js",
      "// Fichier généré par « npm run tops » (mes tops Spotify) : ne pas modifier à la main.\n" +
        "export default " + JSON.stringify(tops, null, 2) + ";\n"
    );
    console.log(`✓ ${tops.artistes.length} artistes, ${tops.albums.length} albums, album de l'année : ${tops.albumAnnee ? "oui" : "non"}`);
  } catch (err) {
    console.log(`✗ Spotify : ${err.message} (donnees/tops.js conservé)`);
    process.exitCode = 1;
  }
}
