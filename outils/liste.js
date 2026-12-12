// Lecture de playlists.txt : une ligne = « URL Spotify | titre affiché ».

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
    const sep = ligne.indexOf("|");
    const url = (sep === -1 ? ligne : ligne.slice(0, sep)).trim();
    const titre = sep === -1 ? null : ligne.slice(sep + 1).trim() || null;
    const id = idDepuisUrl(url);
    if (!id) throw new Error(`playlists.txt, ligne ${i + 1} : lien Spotify de playlist invalide (« ${url} »)`);
    entrees.push({ id, url: `https://open.spotify.com/playlist/${id}`, titre });
  });
  return entrees;
}

export function urlGrandePochette(thumb) {
  return String(thumb).replace("ab67706c0000da84", "ab67706c0000bebb");
}
