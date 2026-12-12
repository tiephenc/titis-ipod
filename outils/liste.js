// Lecture de playlists.txt : une ligne = « URL Spotify | titre affiché | humeur ».

const MOTIF_ID = /^https:\/\/open\.spotify\.com\/playlist\/([A-Za-z0-9]+)(?:[?#].*)?$/;

export function idDepuisUrl(url) {
  const m = MOTIF_ID.exec(String(url).trim());
  return m ? m[1] : null;
}

export function lireListe(texte) {
  const entrees = [];
  String(texte).split(/\r?\n/).forEach((brute, i) => {
    const ligne = brute.trim();
    if (!ligne || ligne.startsWith("#")) return;
    const [url, titre = null, humeur = null] = ligne.split("|").map((c) => c.trim() || null);
    const id = idDepuisUrl(url);
    if (!id) throw new Error(`playlists.txt, ligne ${i + 1} : lien Spotify de playlist invalide (« ${url} »)`);
    entrees.push({ id, url: `https://open.spotify.com/playlist/${id}`, titre, humeur });
  });
  return entrees;
}

/** Remplace le code de taille de l'image Spotify (da84, d72c…) par bebb (640 px). */
export function urlGrandePochette(thumb) {
  return String(thumb).replace(/ab67706c0000[0-9a-f]{4}/, "ab67706c0000bebb");
}

/** Format d'image d'après ses premiers octets : "jpg", "png", "webp" ou null. */
export function formatImage(octets) {
  const hex = Buffer.from(octets).subarray(0, 12).toString("hex");
  if (hex.startsWith("ffd8ff")) return "jpg";
  if (hex.startsWith("89504e47")) return "png";
  if (hex.startsWith("52494646") && hex.slice(16, 24) === "57454250") return "webp";
  return null;
}
