// Lecture du flux RSS public de Letterboxd : derniers films vus, avec leur affiche.

const ENTITES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

export function texte(brut) {
  if (brut == null) return null;
  const cdata = /^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/.exec(brut);
  if (cdata) return cdata[1].trim();
  return brut
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (tout, e) => {
      if (e[0] === "#") {
        const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : tout;
      }
      return ENTITES[e.toLowerCase()] ?? tout;
    })
    .trim();
}

function champ(item, nom) {
  const m = new RegExp(`<${nom}>([\\s\\S]*?)</${nom}>`).exec(item);
  return m ? texte(m[1]) : null;
}

// Affiche : première image de la description, seulement depuis le site d'images de Letterboxd.
function affiche(item) {
  const m = /<description>[\s\S]*?<img src="(https:\/\/a\.ltrbxd\.com\/[^"\s]+)"/.exec(item);
  return m ? texte(m[1]) : "";
}

export function lireFlux(xml, max = 5) {
  const films = [];
  for (const item of String(xml).split("<item>").slice(1)) {
    const titre = champ(item, "letterboxd:filmTitle");
    if (!titre) continue; // listes, articles…
    const note = champ(item, "letterboxd:memberRating");
    films.push({
      titre,
      annee: champ(item, "letterboxd:filmYear") ?? "",
      note: note == null || note === "" ? null : Number(note),
      vuLe: champ(item, "letterboxd:watchedDate") ?? "",
      lien: champ(item, "link") ?? "",
      affiche: affiche(item),
    });
    if (films.length >= max) break;
  }
  return films;
}
