// npm run tops : lit mes artistes et morceaux les plus écoutés sur Spotify (6 derniers mois)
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

async function lire(acces, chemin) {
  const r = await fetch(`https://api.spotify.com/v1/me/top/${chemin}`, { headers: { Authorization: `Bearer ${acces}` } });
  if (!r.ok) throw new Error(`${chemin} : HTTP ${r.status}`);
  return (await r.json()).items ?? [];
}

if (!(id && secret && jeton)) {
  console.log("Tops Spotify pas encore configurés (secrets absents) : donnees/tops.js conservé.");
} else {
  try {
    const acces = await jetonAcces();
    const [artistes, morceaux] = await Promise.all([
      lire(acces, "artists?time_range=medium_term&limit=20"),
      lire(acces, "tracks?time_range=medium_term&limit=50"),
    ]);
    const tops = lireTops({ artistes, morceaux });
    if (!tops.artistes.length && !tops.albums.length) throw new Error("classement vide");
    await writeFile(
      racine + "donnees/tops.js",
      "// Fichier généré par « npm run tops » (mes tops Spotify) : ne pas modifier à la main.\n" +
        "export default " + JSON.stringify(tops, null, 2) + ";\n"
    );
    console.log(`✓ ${tops.artistes.length} artistes, ${tops.albums.length} albums`);
  } catch (err) {
    console.log(`✗ Spotify : ${err.message} (donnees/tops.js conservé)`);
    process.exitCode = 1;
  }
}
