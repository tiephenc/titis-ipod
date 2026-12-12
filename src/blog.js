// Blog d'époque : les textes de textes/, du plus récent au plus ancien.

const MOIS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

export function compteur(n) {
  return `${String(n).padStart(3, "0")} ${n === 1 ? "post" : "posts"}`;
}

export function dateBlog(iso) {
  const [a, m, j] = String(iso).split("-").map(Number);
  return MOIS[m - 1] ? `${MOIS[m - 1]} ${j}, ${a}` : "";
}

// Début du texte pour la liste, coupé à la fin d'un mot.
export function extrait(paragraphes, max = 140) {
  const texte = paragraphes.join(" ").replace(/\s+/g, " ").trim();
  if (texte.length <= max) return texte;
  const coupe = texte.slice(0, max);
  const espace = coupe.lastIndexOf(" ");
  return `${(espace > max / 2 ? coupe.slice(0, espace) : coupe).replace(/[\s.,;:!?]+$/, "")}…`;
}

function el(balise, classe, texte) {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}

export async function demarrerBlog() {
  const racine = document.getElementById("blog");
  if (!racine) return;
  const fenetre = racine.querySelector(".blog");
  const liste = racine.querySelector(".blog-articles");
  const total = racine.querySelector(".blog-compteur");
  const lecture = racine.querySelector(".blog-lecture");
  const sommaire = [racine.querySelector(".blog-banniere"), liste, racine.querySelector(".blog-pied")];

  let textes = [];
  try { textes = (await import("../donnees/textes.js")).default; } catch {}
  total.textContent = compteur(textes.length);
  liste.replaceChildren();

  if (!textes.length) {
    liste.append(el("p", "blog-vide", "nothing here yet…"));
    return;
  }

  // Lecture dans le même écran : ni fenêtre par-dessus ni changement d'adresse,
  // ce que le navigateur d'Instagram gère mal.
  let positionListe = 0;
  let bouton = null;
  function ouvrir(t, depuis) {
    positionListe = fenetre.scrollTop;
    bouton = depuis;
    const retourHaut = el("button", "blog-retour", "← all posts");
    retourHaut.type = "button";
    retourHaut.addEventListener("click", fermer);
    const titre = el("h3", "", t.titre);
    titre.tabIndex = -1;
    const corps = el("div", "blog-texte");
    for (const para of t.paragraphes) corps.append(el("p", "", para));
    const retourBas = el("button", "blog-retour blog-retour-bas", "← back to all posts");
    retourBas.type = "button";
    retourBas.addEventListener("click", fermer);
    lecture.replaceChildren(retourHaut, titre, el("p", "blog-date", dateBlog(t.date)), corps, retourBas);
    for (const e of sommaire) e.hidden = true;
    lecture.hidden = false;
    fenetre.scrollTop = 0;
    titre.focus({ preventScroll: true });
  }
  function fermer() {
    lecture.hidden = true;
    lecture.replaceChildren();
    for (const e of sommaire) e.hidden = false;
    fenetre.scrollTop = positionListe;
    bouton?.focus({ preventScroll: true });
  }
  racine.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lecture.hidden) fermer();
  });

  for (const t of textes) {
    const article = el("article", "blog-article");
    const titre = el("h3");
    const lien = el("button", "blog-ouvrir", t.titre);
    lien.type = "button";
    lien.addEventListener("click", () => ouvrir(t, lien));
    titre.append(lien);
    article.append(titre, el("p", "blog-date", dateBlog(t.date)), el("p", "blog-extrait", extrait(t.paragraphes)), el("p", "blog-lire", "read →"));
    liste.append(article);
  }
}
