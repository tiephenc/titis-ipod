// Téléphone à clapet : un répertoire de mes comptes, et un petit mot qui part dans
// les DM Instagram de @tiephen_ (le texte est copié, puis la conversation s'ouvre).
// Touches comme sur un vrai mobile : celle de gauche écrit puis envoie,
// celle de droite revient au répertoire puis raccroche.
import { clic, bip } from "./son.js";

export const LIEN_DM = "https://ig.me/m/tiephen_";

export const REPERTOIRE = [
  { nom: "instagram", detail: "@flashedbytiti", lien: "https://www.instagram.com/flashedbytiti" },
  { nom: "tiktok", detail: "@tiephen_", lien: "https://www.tiktok.com/@tiephen_" },
  { nom: "letterboxd", detail: "films · t1ephen", lien: "https://letterboxd.com/t1ephen/" },
  { nom: "bingers", detail: "series · @titii", lien: "https://bingers.app/@titii" },
  { nom: "pro mail", detail: "formal inquiries", lien: "#contact" },
];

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
  const contacts = racine.querySelector(".tel-contacts");
  const message = racine.querySelector(".tel-message");
  const liste = racine.querySelector(".tel-liste");
  const zone = racine.querySelector(".tel-texte");
  const gauche = racine.querySelector(".tel-envoyer");
  const droite = racine.querySelector(".tel-fermer");
  const note = racine.querySelector(".tel-note");

  const majHeure = () => { const d = new Date(); heure.textContent = `${deux(d.getHours())}:${deux(d.getMinutes())}`; };
  majHeure();
  setInterval(majHeure, 30_000);

  for (const c of REPERTOIRE) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = c.lien;
    const nom = document.createElement("span");
    nom.className = "tel-nom";
    nom.textContent = c.nom;
    const detail = document.createElement("span");
    detail.className = "tel-detail";
    detail.textContent = c.detail;
    a.append(nom, detail);
    a.addEventListener("click", () => { navigator.vibrate?.(8); clic(); });
    li.append(a);
    liste.append(li);
  }

  let ecriture = false;
  function montrer(enEcriture) {
    ecriture = enEcriture;
    contacts.hidden = enEcriture;
    message.hidden = !enEcriture;
    note.hidden = true;
    gauche.textContent = enEcriture ? "send" : "write";
    gauche.setAttribute("aria-label", enEcriture ? "Envoyer en message privé Instagram" : "Écrire un message");
    droite.textContent = enEcriture ? "back" : "end";
    droite.setAttribute("aria-label", enEcriture ? "Revenir au répertoire" : "Refermer le téléphone");
    if (enEcriture) zone.focus({ preventScroll: true });
  }

  function ouvrir() {
    appareil.classList.add("ouvert");
    ouvrirBtn.setAttribute("aria-expanded", "true");
    montrer(false);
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
  droite.addEventListener("click", () => {
    if (ecriture) { montrer(false); clic(); } else refermer();
  });

  for (const t of racine.querySelectorAll(".tel-touches button")) {
    t.addEventListener("click", () => { navigator.vibrate?.(6); bip(700 + Number(t.dataset.n || 0) * 60); });
  }

  gauche.addEventListener("click", async () => {
    navigator.vibrate?.(15);
    clic();
    if (!ecriture) return montrer(true);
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
