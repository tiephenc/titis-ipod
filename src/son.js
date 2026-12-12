// Son partagé par tous les objets : coupé par défaut, réglage gardé sur l'appareil.
import { creerClic } from "./sons.js";

const CLE = "baladeur.son";
const sonClic = creerClic();
let actif = false;
try { actif = localStorage.getItem(CLE) === "1"; } catch {}

export function sonActif() {
  return actif;
}

export function basculerSon() {
  actif = !actif;
  try { localStorage.setItem(CLE, actif ? "1" : "0"); } catch {}
  document.dispatchEvent(new CustomEvent("son-change", { detail: { actif } }));
  if (actif) sonClic.jouer();
  return actif;
}

export function clic() {
  if (actif) sonClic.jouer();
}

export function bip(frequence = 1200) {
  if (actif) sonClic.jouer(frequence, 0.07);
}

/** Relie un bouton 🔈/🔇 au son partagé. */
export function brancherBoutonSon(bouton) {
  const afficher = () => {
    bouton.textContent = actif ? "🔈" : "🔇";
    bouton.setAttribute("aria-pressed", String(actif));
  };
  bouton.addEventListener("click", basculerSon);
  document.addEventListener("son-change", afficher);
  afficher();
}
