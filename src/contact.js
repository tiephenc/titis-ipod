// Contact pro : la carte de visite en haut de l'accueil. L'adresse est assemblée au chargement
// du script (jamais écrite d'un seul tenant dans le code), et l'e-mail est préparé.
import { clic } from "./son.js";

const MORCEAUX = ["tiephenchauvin", "zohomail", "eu"];

export const MOTIFS = ["collaboration", "booking", "press", "other"];

export function adresse() {
  return `${MORCEAUX[0]}${String.fromCharCode(64)}${MORCEAUX[1]}.${MORCEAUX[2]}`;
}

export function lienPro({ nom = "", motif = "other", message = "" }) {
  const n = nom.trim();
  const m = MOTIFS.includes(motif) ? motif : "other";
  const sujet = n ? `[pro] ${m} — ${n}` : `[pro] ${m}`;
  const corps = n ? `${message}\n\n— ${n}` : message;
  return `mailto:${adresse()}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
}

export function demarrerContact() {
  const carte = document.querySelector(".contact");
  if (!carte) return;
  const champAdresse = carte.querySelector(".contact-adresse");
  const copier = carte.querySelector(".contact-copier");
  const formulaire = carte.querySelector(".contact-formulaire");
  const etat = carte.querySelector(".contact-etat");
  let attente;

  champAdresse.textContent = adresse();

  copier.addEventListener("click", async () => {
    clic();
    try {
      await navigator.clipboard.writeText(adresse());
      copier.textContent = "copied!";
    } catch {
      // Navigateur d'Instagram sans presse-papiers : on sélectionne l'adresse.
      const plage = document.createRange();
      plage.selectNodeContents(champAdresse);
      getSelection().removeAllRanges();
      getSelection().addRange(plage);
      copier.textContent = "selected";
    }
    setTimeout(() => { copier.textContent = "copy"; }, 2000);
  });

  formulaire.addEventListener("submit", (e) => {
    e.preventDefault();
    clic();
    const donnees = new FormData(formulaire);
    etat.textContent = "opening your mail app…";
    location.href = lienPro({
      nom: String(donnees.get("nom") ?? ""),
      motif: String(donnees.get("motif") ?? "other"),
      message: String(donnees.get("message") ?? ""),
    });
    // Rien ne s'est ouvert (fréquent dans le navigateur d'Instagram) : on le dit clairement.
    clearTimeout(attente);
    attente = setTimeout(() => {
      if (document.visibilityState === "visible") {
        etat.textContent = "nothing opened? copy the address above and write from your mail app.";
      }
    }, 1500);
  });
}
