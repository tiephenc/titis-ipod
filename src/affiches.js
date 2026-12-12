// Films & séries en affiches : le dernier en grand, les quatre d'avant en petit.
// Films : flux Letterboxd ; séries : page publique Bingers. Tout est inséré en texte.
import { clic } from "./son.js";

const MOIS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

export const ONGLETS = [
  { id: "films", lien: "https://letterboxd.com/t1ephen/", bouton: "all my films on letterboxd ↗", site: /^https:\/\/letterboxd\.com\//, image: /^https:\/\/a\.ltrbxd\.com\// },
  { id: "series", lien: "https://bingers.app/@titii", bouton: "all my series on bingers ↗", site: /^https:\/\/bingers\.app\//, image: /^https:\/\/catalog\.bingers\.app\// },
];

export function etoiles(note) {
  if (note == null || !(note > 0)) return "";
  return "★".repeat(Math.floor(note)) + (note % 1 >= 0.5 ? "½" : "");
}

export function dateCourte(iso) {
  const [, m, j] = String(iso).split("-").map(Number);
  return MOIS[m - 1] && j ? `${MOIS[m - 1]} ${j}` : "";
}

export const lienSur = (lien, motif, repli) => (motif.test(lien) ? lien : repli);

const el = (balise, classe, texte) => {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte) e.textContent = texte;
  return e;
};

// Affiche, ou à défaut une carte avec le titre.
function affiche(e, onglet, grande) {
  if (e.affiche && onglet.image.test(e.affiche)) {
    const img = el("img", "affiche");
    img.src = e.affiche;
    img.alt = `Affiche : ${e.titre}`;
    img.loading = grande ? "eager" : "lazy";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    img.width = 200;
    img.height = 300;
    return img;
  }
  return el("span", "affiche affiche-vide", e.titre);
}

function remplir(page, elements, onglet, details) {
  page.replaceChildren();
  if (!elements.length) {
    page.append(el("p", "affiches-vide", onglet.id === "films" ? "no films yet" : "no series yet"));
    return;
  }
  const [premier, ...suite] = elements;
  const vedette = el("a", "vedette");
  vedette.href = lienSur(premier.lien, onglet.site, onglet.lien);
  const texte = el("span", "vedette-texte");
  const d = details(premier);
  texte.append(
    el("span", "vedette-etiquette", d.etiquette),
    el("span", "vedette-titre", premier.titre),
    el("span", "vedette-annee", premier.annee),
  );
  if (d.note) texte.append(el("span", "vedette-note", d.note));
  if (d.info) texte.append(el("span", "vedette-info", d.info));
  vedette.append(affiche(premier, onglet, true), texte);

  const grille = el("ol", "grille");
  for (const e of suite.slice(0, 4)) {
    const a = el("a");
    a.href = lienSur(e.lien, onglet.site, onglet.lien);
    a.setAttribute("aria-label", [e.titre, e.annee, details(e).note].filter(Boolean).join(", "));
    a.append(affiche(e, onglet, false), el("span", "grille-note", details(e).note || e.annee));
    const li = el("li");
    li.append(a);
    grille.append(li);
  }
  page.append(vedette, grille);
}

export async function demarrerAffiches() {
  const racine = document.getElementById("tele");
  if (!racine) return;
  const onglets = [...racine.querySelectorAll(".affiches-onglet")];
  const pages = [...racine.querySelectorAll(".affiches-page")];
  const ouvrir = racine.querySelector(".affiches-ouvrir");
  const charger = async (chemin) => { try { return (await import(chemin)).default; } catch { return []; } };

  remplir(pages[0], await charger("../donnees/films.js"), ONGLETS[0], (f) => ({
    etiquette: "last watched",
    note: etoiles(f.note),
    info: f.vuLe ? `watched ${dateCourte(f.vuLe)}` : "",
  }));
  remplir(pages[1], (await charger("../donnees/series.js")).map((s) => ({ ...s, titre: s.titre.replace(/\s*\(\d{4}\)$/, "") })), ONGLETS[1], (s) => ({
    etiquette: "watching now",
    note: s.favori ? "♥ favorite" : "",
    info: "",
  }));

  function afficher(i) {
    onglets.forEach((o, n) => {
      o.setAttribute("aria-selected", String(n === i));
      o.tabIndex = n === i ? 0 : -1;
    });
    pages.forEach((p, n) => { p.hidden = n !== i; });
    ouvrir.href = ONGLETS[i].lien;
    ouvrir.textContent = ONGLETS[i].bouton;
  }
  onglets.forEach((o, i) => {
    o.addEventListener("click", () => {
      if (o.getAttribute("aria-selected") === "true") return;
      navigator.vibrate?.(8);
      clic();
      afficher(i);
    });
    o.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const j = (i + 1) % onglets.length;
      afficher(j);
      onglets[j].focus();
    });
  });
  afficher(0);
}
