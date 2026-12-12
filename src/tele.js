// Télé et télécommande : CH 01 films (Letterboxd, télétexte), CH 02 séries (Bingers).
import { clic } from "./son.js";

export const CHAINES = [
  { num: 1, page: "P101", nom: "FILMS", lien: "https://letterboxd.com/t1ephen/", bouton: "Ouvrir Letterboxd" },
  { num: 2, page: "P102", nom: "SÉRIES", lien: "https://bingers.app/@tiephenchauvin", bouton: "Ouvrir Bingers" },
];

export function etoiles(note) {
  if (note == null || !(note > 0)) return "";
  return "★".repeat(Math.floor(note)) + (note % 1 >= 0.5 ? "½" : "");
}

export function dateTeletexte(iso) {
  const [, m, j] = String(iso).split("-");
  return j && m ? `${j}/${m}` : "";
}

export function chaineVoisine(i, sens) {
  return (i + sens + CHAINES.length) % CHAINES.length;
}

export async function demarrerTele() {
  const racine = document.getElementById("tele");
  if (!racine) return;
  const ecran = racine.querySelector(".tv-ecran");
  const pages = [...racine.querySelectorAll(".ttx")];
  const indicateur = racine.querySelector(".tv-ch");
  const liste = racine.querySelector(".ttx-films");
  const ok = racine.querySelector(".tc-ok");
  const reduit = matchMedia("(prefers-reduced-motion: reduce)");
  let courante = 0;
  let minuteur;

  let films = [];
  try { films = (await import("../donnees/films.js")).default; } catch {}
  liste.replaceChildren();
  if (!films.length) {
    const li = document.createElement("li");
    li.textContent = "no films yet";
    liste.append(li);
  }
  for (const f of films) {
    const li = document.createElement("li");
    const date = document.createElement("span");
    date.className = "ttx-date";
    date.textContent = dateTeletexte(f.vuLe);
    const titre = document.createElement("span");
    titre.className = "ttx-titre";
    titre.textContent = f.annee ? `${f.titre} (${f.annee})` : f.titre;
    const note = document.createElement("span");
    note.className = "ttx-note";
    note.textContent = etoiles(f.note);
    li.append(date, titre, note);
    liste.append(li);
  }

  function afficher(i) {
    courante = i;
    const c = CHAINES[i];
    pages.forEach((p, n) => { p.hidden = n !== i; });
    indicateur.textContent = `CH ${String(c.num).padStart(2, "0")}`;
    ok.setAttribute("aria-label", c.bouton);
    clearTimeout(minuteur);
    if (!reduit.matches) {
      ecran.classList.add("tv-neige");
      minuteur = setTimeout(() => ecran.classList.remove("tv-neige"), 300);
    }
  }

  const zapper = (i) => { navigator.vibrate?.(8); clic(); afficher(i); };
  const ouvrir = () => { navigator.vibrate?.(15); clic(); location.assign(CHAINES[courante].lien); };

  racine.querySelector(".tc-plus").addEventListener("click", () => zapper(chaineVoisine(courante, 1)));
  racine.querySelector(".tc-moins").addEventListener("click", () => zapper(chaineVoisine(courante, -1)));
  for (const b of racine.querySelectorAll(".tc-num")) {
    b.addEventListener("click", () => zapper(Number(b.dataset.chaine)));
  }
  ok.addEventListener("click", ouvrir);
  ecran.addEventListener("click", ouvrir);

  afficher(0);
  ecran.classList.remove("tv-neige");
}
