// Contact pro : fiche toujours accessible, adresse affichée à l'ouverture, e-mail préparé.
import { adresse } from "./telephone.js";
import { clic } from "./son.js";

export const MOTIFS = ["collaboration", "booking", "press", "other"];

export function lienPro({ nom = "", motif = "other", message = "" }) {
  const n = nom.trim();
  const m = MOTIFS.includes(motif) ? motif : "other";
  const sujet = n ? `[pro] ${m} — ${n}` : `[pro] ${m}`;
  const corps = n ? `${message}\n\n— ${n}` : message;
  return `mailto:${adresse()}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
}

export function demarrerContact() {
  const bouton = document.querySelector(".nav-contact");
  const fiche = document.querySelector(".contact");
  if (!bouton || !fiche) return;
  const etagere = document.querySelector(".etagere");
  const navigation = document.querySelector(".navigation");
  const champAdresse = fiche.querySelector(".contact-adresse");
  const copier = fiche.querySelector(".contact-copier");
  const formulaire = fiche.querySelector(".contact-formulaire");
  const etat = fiche.querySelector(".contact-etat");

  function ouvrir() {
    champAdresse.textContent = adresse();
    copier.textContent = "copy";
    etat.textContent = "";
    fiche.hidden = false;
    etagere.inert = true;
    navigation.inert = true;
    bouton.setAttribute("aria-expanded", "true");
    navigator.vibrate?.(10);
    clic();
    fiche.querySelector(".contact-fermer").focus({ preventScroll: true });
  }
  function fermer() {
    if (fiche.hidden) return;
    fiche.hidden = true;
    etagere.inert = false;
    navigation.inert = false;
    bouton.setAttribute("aria-expanded", "false");
    bouton.focus({ preventScroll: true });
  }

  bouton.addEventListener("click", ouvrir);
  document.querySelectorAll(".ouvre-contact").forEach((b) => b.addEventListener("click", () => {
    document.dispatchEvent(new CustomEvent("fermer-ensemble"));
    ouvrir();
  }));
  fiche.querySelector(".contact-fermer").addEventListener("click", fermer);
  fiche.addEventListener("click", (e) => { if (e.target === fiche) fermer(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") fermer(); });

  copier.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(adresse());
      copier.textContent = "copied!";
    } catch {
      const plage = document.createRange();
      plage.selectNodeContents(champAdresse);
      getSelection().removeAllRanges();
      getSelection().addRange(plage);
      copier.textContent = "selected";
    }
  });

  formulaire.addEventListener("submit", (e) => {
    e.preventDefault();
    const donnees = new FormData(formulaire);
    location.href = lienPro({
      nom: String(donnees.get("nom") ?? ""),
      motif: String(donnees.get("motif") ?? "other"),
      message: String(donnees.get("message") ?? ""),
    });
    etat.textContent = "opening your mail app… nothing? copy the address above.";
  });
}
