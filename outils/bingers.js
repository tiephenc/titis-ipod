// Lecture de la page publique Bingers (https://bingers.app/@titii) : séries regardées, avec leur affiche.
import { texte } from "./films.js";

const CARTE = /<a href="(\/t\/[^"]+)"([\s\S]*?)font-semibold">([^<]*)<\/span><span[^>]*>([^<]*)<\/span>/g;
const AFFICHE = /<img src="(https:\/\/catalog\.bingers\.app\/[^"\s]+)"/;

function section(html, id) {
  const debut = html.indexOf(`id="${id}"`);
  if (debut < 0) return "";
  const fin = html.indexOf("<h2", debut + 1);
  return html.slice(debut, fin < 0 ? undefined : fin);
}

function cartes(bloc) {
  return [...bloc.matchAll(CARTE)].map(([, chemin, milieu, titre, info]) => ({
    titre: texte(titre),
    annee: (/(\d{4})/.exec(texte(info)) ?? [])[1] ?? "",
    lien: "https://bingers.app" + chemin,
    affiche: (AFFICHE.exec(milieu) ?? [])[1] ?? "",
  }));
}

export function lireProfil(html, max = 5) {
  const favoris = new Set(cartes(section(html, "favorite-shows-heading")).map((s) => s.lien));
  return cartes(section(html, "shows-heading"))
    .slice(0, max)
    .map((s) => ({ ...s, favori: favoris.has(s.lien) }));
}
