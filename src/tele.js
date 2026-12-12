// Télé : deux onglets sur l'écran, films (Letterboxd, en télétexte) et séries (Bingers).
import { clic } from "./son.js";

export const CHAINES = [
  { id: "films", lien: "https://letterboxd.com/t1ephen/", bouton: "open letterboxd ↗" },
  { id: "series", lien: "https://bingers.app/@titii", bouton: "open bingers ↗" },
];

export function etoiles(note) {
  if (note == null || !(note > 0)) return "";
  return "★".repeat(Math.floor(note)) + (note % 1 >= 0.5 ? "½" : "");
}

export function dateTeletexte(iso) {
  const [, m, j] = String(iso).split("-");
  return j && m ? `${j}/${m}` : "";
}

// Une ligne de télétexte par élément : date (ou année), titre, note ; chaque ligne est un lien.
function remplir(liste, elements, vide, colonnes, lienSur, lienParDefaut) {
  liste.replaceChildren();
  if (!elements.length) {
    const li = document.createElement("li");
    li.className = "ttx-vide";
    li.textContent = vide;
    liste.append(li);
  }
  for (const e of elements) {
    const [debut, milieu, fin] = colonnes(e);
    const a = document.createElement("a");
    a.href = lienSur.test(e.lien) ? e.lien : lienParDefaut;
    for (const [classe, valeur] of [["ttx-date", debut], ["ttx-titre", milieu], ["ttx-note", fin]]) {
      const s = document.createElement("span");
      s.className = classe;
      s.textContent = valeur;
      a.append(s);
    }
    const fleche = document.createElement("span");
    fleche.className = "ttx-fleche";
    fleche.setAttribute("aria-hidden", "true");
    fleche.textContent = "›";
    a.append(fleche);
    const li = document.createElement("li");
    li.append(a);
    liste.append(li);
  }
}

export async function demarrerTele() {
  const racine = document.getElementById("tele");
  if (!racine) return;
  const ecran = racine.querySelector(".tv-ecran");
  const onglets = [...racine.querySelectorAll(".tv-onglet")];
  const pages = [...racine.querySelectorAll(".ttx")];
  const ouvrir = racine.querySelector(".tv-ouvrir");
  const reduit = matchMedia("(prefers-reduced-motion: reduce)");
  let minuteur;

  const charger = async (chemin) => { try { return (await import(chemin)).default; } catch { return []; } };
  remplir(racine.querySelector(".ttx-films:not(.ttx-series)"), await charger("../donnees/films.js"), "no films yet", (f) => [
    dateTeletexte(f.vuLe), f.annee ? `${f.titre} (${f.annee})` : f.titre, etoiles(f.note),
  ], /^https:\/\/letterboxd\.com\//, CHAINES[0].lien);
  remplir(racine.querySelector(".ttx-series"), await charger("../donnees/series.js"), "no series yet", (s) => [
    s.annee, s.titre.replace(/\s*\(\d{4}\)$/, ""), s.favori ? "♥" : "",
  ], /^https:\/\/bingers\.app\//, CHAINES[1].lien);

  function afficher(i, avecNeige) {
    const c = CHAINES[i];
    onglets.forEach((o, n) => {
      o.setAttribute("aria-selected", String(n === i));
      o.tabIndex = n === i ? 0 : -1;
    });
    pages.forEach((p, n) => { p.hidden = n !== i; });
    ouvrir.href = c.lien;
    ouvrir.textContent = c.bouton;
    clearTimeout(minuteur);
    if (avecNeige && !reduit.matches) {
      ecran.classList.add("tv-neige");
      minuteur = setTimeout(() => ecran.classList.remove("tv-neige"), 300);
    }
  }

  onglets.forEach((o, i) => {
    o.addEventListener("click", () => {
      if (o.getAttribute("aria-selected") === "true") return;
      navigator.vibrate?.(8);
      clic();
      afficher(i, true);
    });
    o.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const j = (i + 1) % onglets.length;
      afficher(j, true);
      onglets[j].focus();
    });
  });

  afficher(0, false);
}
