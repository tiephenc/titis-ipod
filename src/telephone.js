// Téléphone à clapet : écrire un petit mot, qui part dans les DM Instagram de @tiephen_.
// Le texte est copié, puis la conversation s'ouvre : il n'y a plus qu'à coller.
import { clic, bip } from "./son.js";

export const LIEN_DM = "https://ig.me/m/tiephen_";

const deux = (n) => String(n).padStart(2, "0");

async function copierTexte(texte) {
  try {
    await navigator.clipboard.writeText(texte);
    return true;
  } catch {
    return false;
  }
}

export function demarrerTelephone() {
  const racine = document.getElementById("telephone");
  if (!racine) return;
  const appareil = racine.querySelector(".tel");
  const heure = racine.querySelector(".tel-heure");
  const ouvrirBtn = racine.querySelector(".tel-ouvrir");
  const zone = racine.querySelector(".tel-texte");
  const envoyer = racine.querySelector(".tel-envoyer");
  const fermer = racine.querySelector(".tel-fermer");
  const note = racine.querySelector(".tel-note");

  const majHeure = () => { const d = new Date(); heure.textContent = `${deux(d.getHours())}:${deux(d.getMinutes())}`; };
  majHeure();
  setInterval(majHeure, 30_000);

  function ouvrir() {
    appareil.classList.add("ouvert");
    ouvrirBtn.setAttribute("aria-expanded", "true");
    navigator.vibrate?.(12);
    clic();
  }
  function refermer() {
    appareil.classList.remove("ouvert");
    ouvrirBtn.setAttribute("aria-expanded", "false");
    note.hidden = true;
    navigator.vibrate?.(8);
    clic();
    ouvrirBtn.focus({ preventScroll: true });
  }

  ouvrirBtn.addEventListener("click", ouvrir);
  fermer.addEventListener("click", refermer);

  for (const t of racine.querySelectorAll(".tel-touches button")) {
    t.addEventListener("click", () => { navigator.vibrate?.(6); bip(700 + Number(t.dataset.n || 0) * 60); });
  }

  envoyer.addEventListener("click", async () => {
    navigator.vibrate?.(15);
    clic();
    const texte = zone.value.trim();
    const copie = texte ? await copierTexte(texte) : false;
    note.textContent = copie
      ? "message copied — paste it in the chat"
      : texte ? "opening the chat… copy your message first" : "opening the chat…";
    note.hidden = false;
    // Un court instant pour lire la note, puis la conversation Instagram.
    setTimeout(() => { location.href = LIEN_DM; }, copie ? 900 : 300);
  });
}
