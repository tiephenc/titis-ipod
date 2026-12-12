// Télé : deux onglets sur l'écran, films (Letterboxd, en télétexte) et séries (Bingers).
import { clic } from "./son.js";

export const CHAINES = [
  { id: "films", lien: "https://letterboxd.com/t1ephen/", bouton: "open letterboxd ↗" },
  { id: "series", lien: "https://bingers.app/@tiephenchauvin", bouton: "open bingers ↗" },
];

export function etoiles(note) {
  if (note == null || !(note > 0)) return "";
  return "★".repeat(Math.floor(note)) + (note % 1 >= 0.5 ? "½" : "");
}

export function dateTeletexte(iso) {
  const [, m, j] = String(iso).split("-");
  return j && m ? `${j}/${m}` : "";
}

export async function demarrerTele() {
  const racine = document.getElementById("tele");
  if (!racine) return;
  const ecran = racine.querySelector(".tv-ecran");
  const onglets = [...racine.querySelectorAll(".tv-onglet")];
  const pages = [...racine.querySelectorAll(".ttx")];
  const liste = racine.querySelector(".ttx-films");
  const ouvrir = racine.querySelector(".tv-ouvrir");
  const reduit = matchMedia("(prefers-reduced-motion: reduce)");
  let minuteur;

  let films = [];
  try { films = (await import("../donnees/films.js")).default; } catch {}
  liste.replaceChildren();
  if (!films.length) {
    const li = document.createElement("li");
    li.className = "ttx-vide";
    li.textContent = "no films yet";
    liste.append(li);
  }
  for (const f of films) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = /^https:\/\/letterboxd\.com\//.test(f.lien) ? f.lien : CHAINES[0].lien;
    const date = document.createElement("span");
    date.className = "ttx-date";
    date.textContent = dateTeletexte(f.vuLe);
    const titre = document.createElement("span");
    titre.className = "ttx-titre";
    titre.textContent = f.annee ? `${f.titre} (${f.annee})` : f.titre;
    const note = document.createElement("span");
    note.className = "ttx-note";
    note.textContent = etoiles(f.note);
    const fleche = document.createElement("span");
    fleche.className = "ttx-fleche";
    fleche.setAttribute("aria-hidden", "true");
    fleche.textContent = "›";
    a.append(date, titre, note, fleche);
    li.append(a);
    liste.append(li);
  }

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
