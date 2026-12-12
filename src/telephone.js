// Téléphone à clapet : écrire un message qui part par e-mail.
// L'adresse est assemblée au moment du clic, jamais écrite d'un seul tenant.
import { clic, bip } from "./son.js";

const MORCEAUX = ["tiephenchauvin", "zohomail", "eu"];

export function adresse() {
  return `${MORCEAUX[0]}${String.fromCharCode(64)}${MORCEAUX[1]}.${MORCEAUX[2]}`;
}

export function lienMail(texte) {
  return `mailto:${adresse()}?subject=from%20titi's%20site&body=${encodeURIComponent(texte)}`;
}

const deux = (n) => String(n).padStart(2, "0");

export function demarrerTelephone() {
  const racine = document.getElementById("telephone");
  if (!racine) return;
  const appareil = racine.querySelector(".tel");
  const heure = racine.querySelector(".tel-heure");
  const ouvrirBtn = racine.querySelector(".tel-ouvrir");
  const zone = racine.querySelector(".tel-texte");
  const envoyer = racine.querySelector(".tel-envoyer");
  const fermer = racine.querySelector(".tel-fermer");
  const secours = racine.querySelector(".tel-secours");
  const secoursAdresse = racine.querySelector(".tel-adresse");
  const copier = racine.querySelector(".tel-copier");
  let attente;

  const majHeure = () => { const d = new Date(); heure.textContent = `${deux(d.getHours())}:${deux(d.getMinutes())}`; };
  majHeure();
  setInterval(majHeure, 30_000);

  function ouvrir() {
    appareil.classList.add("ouvert");
    ouvrirBtn.setAttribute("aria-expanded", "true");
    navigator.vibrate?.(12);
    clic();
    setTimeout(() => zone.focus({ preventScroll: true }), 450);
  }
  function refermer() {
    clearTimeout(attente);
    appareil.classList.remove("ouvert");
    ouvrirBtn.setAttribute("aria-expanded", "false");
    secours.hidden = true;
    navigator.vibrate?.(8);
    clic();
    ouvrirBtn.focus({ preventScroll: true });
  }

  ouvrirBtn.addEventListener("click", ouvrir);
  fermer.addEventListener("click", refermer);

  for (const t of racine.querySelectorAll(".tel-touches button")) {
    t.addEventListener("click", () => { navigator.vibrate?.(6); bip(700 + Number(t.dataset.n || 0) * 60); });
  }

  envoyer.addEventListener("click", () => {
    navigator.vibrate?.(15);
    clic();
    secours.hidden = true;
    location.href = lienMail(zone.value);
    // La messagerie ne s'est pas ouverte (navigateur d'Instagram…) : on propose de copier.
    clearTimeout(attente);
    attente = setTimeout(() => {
      if (document.visibilityState !== "visible") return;
      secoursAdresse.textContent = adresse();
      copier.textContent = "copy";
      secours.hidden = false;
    }, 1500);
  });

  copier.addEventListener("click", async () => {
    const texte = zone.value.trim() ? `${adresse()}\n\n${zone.value}` : adresse();
    try {
      await navigator.clipboard.writeText(texte);
    } catch {
      // Repli : on sélectionne l'adresse pour que le visiteur la copie lui-même.
      const plage = document.createRange();
      plage.selectNodeContents(secoursAdresse);
      getSelection().removeAllRanges();
      getSelection().addRange(plage);
      copier.textContent = "select & copy ↑";
      return;
    }
    copier.textContent = "copied!";
  });
}
