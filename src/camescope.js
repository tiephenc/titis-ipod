// Caméscope : molette de mode CAMERA (Instagram) / PLAY (TikTok), bouton rouge qui ouvre le lien.
import { clic } from "./son.js";

const MOIS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const deux = (n) => String(n).padStart(2, "0");

export function formatHorodatage(d) {
  return `${MOIS[d.getMonth()]}.${deux(d.getDate())} ${d.getFullYear()}  ${deux(d.getHours())}:${deux(d.getMinutes())}`;
}

export const MODES = {
  camera: { lien: "https://www.instagram.com/flashedbytiti", nom: "flashedbytiti", bouton: "Ouvrir Instagram" },
  play: { lien: "https://www.tiktok.com/@tiephen_", nom: "@tiephen_", bouton: "Ouvrir TikTok" },
};

export function demarrerCamescope() {
  const racine = document.getElementById("camescope");
  if (!racine) return;
  const ecran = racine.querySelector(".cam-ecran");
  const heure = racine.querySelector(".cam-heure");
  const nom = racine.querySelector(".cam-nom");
  const compteurBande = racine.querySelector(".cam-bande");
  const molette = racine.querySelector(".cam-molette");
  const bouton = racine.querySelector(".cam-rec");
  const reduit = matchMedia("(prefers-reduced-motion: reduce)");
  let mode = "camera";
  let enCours = false;
  let debutBande = Date.now();

  const majHeure = () => { heure.textContent = formatHorodatage(new Date()); };
  majHeure();
  setInterval(majHeure, 60_000);

  setInterval(() => {
    if (mode !== "play") return;
    const s = Math.floor((Date.now() - debutBande) / 1000);
    compteurBande.textContent = `0:${deux(Math.floor(s / 60) % 60)}:${deux(s % 60)}`;
  }, 1000);

  function choisir(m) {
    if (m === mode) return;
    mode = m;
    navigator.vibrate?.(10);
    clic();
    debutBande = Date.now();
    compteurBande.textContent = "0:00:00";
    racine.dataset.mode = mode;
    nom.textContent = MODES[mode].nom;
    bouton.setAttribute("aria-label", MODES[mode].bouton);
    molette.setAttribute("aria-valuenow", mode === "camera" ? "0" : "1");
    molette.setAttribute("aria-valuetext", mode === "camera" ? "Camera : Instagram" : "Play : TikTok");
  }
  const basculer = () => choisir(mode === "camera" ? "play" : "camera");

  // Molette : appui = bascule, glissement vertical = haut CAMERA / bas PLAY.
  let depart = null;
  molette.addEventListener("pointerdown", (e) => { depart = e.clientY; molette.setPointerCapture(e.pointerId); });
  molette.addEventListener("pointerup", (e) => {
    if (depart === null) return;
    const dy = e.clientY - depart;
    depart = null;
    if (Math.abs(dy) < 12) basculer();
    else choisir(dy < 0 ? "camera" : "play");
  });
  molette.addEventListener("pointercancel", () => { depart = null; });
  molette.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") choisir("camera");
    else if (e.key === "ArrowDown" || e.key === "ArrowRight") choisir("play");
    else if (e.key === "Enter" || e.key === " ") basculer();
    else return;
    e.preventDefault();
  });

  bouton.addEventListener("click", () => {
    if (enCours) return;
    enCours = true;
    navigator.vibrate?.(15);
    clic();
    const lien = MODES[mode].lien;
    if (reduit.matches) { location.assign(lien); return; }
    ecran.classList.add("cam-mise-au-point");
    setTimeout(() => location.assign(lien), 850);
  });

  // Retour sur la page après l'ouverture du lien : on remet l'écran normal.
  const revenir = () => {
    if (document.visibilityState !== "visible") return;
    enCours = false;
    ecran.classList.remove("cam-mise-au-point");
  };
  document.addEventListener("visibilitychange", () => setTimeout(revenir, 600));
  addEventListener("pageshow", (e) => { if (e.persisted) revenir(); });
}
