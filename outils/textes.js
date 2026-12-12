// Lecture des textes du blog : textes/AAAA-MM-JJ-nom.txt, première ligne = titre.

const MOTIF_NOM = /^(\d{4}-\d{2}-\d{2})-(.+)\.txt$/;

export function lireTexte(nomFichier, contenu) {
  const m = MOTIF_NOM.exec(nomFichier);
  if (!m) return null;
  const lignes = String(contenu).replace(/\r\n?/g, "\n").split("\n");
  const debut = lignes.findIndex((l) => l.trim());
  const titre = debut === -1 ? "" : lignes[debut].trim();
  const corps = debut === -1 ? "" : lignes.slice(debut + 1).join("\n");
  const paragraphes = corps
    .split(/\n[ \t]*\n/)
    .map((p) => p.replace(/^\n+|\n+$/g, "").replace(/[ \t]+$/gm, ""))
    .filter((p) => p.trim());
  return { date: m[1], slug: m[2], titre, paragraphes };
}

export function trierTextes(liste) {
  return [...liste].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
