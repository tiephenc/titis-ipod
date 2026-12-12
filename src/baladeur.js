// Interactions du baladeur : carrousel, molette, glissement, clavier, son, vibration.
import playlists from "../donnees/playlists.js";
import { angleDepuis, creerCompteur } from "./molette.js";
import { borner, placement } from "./carrousel.js";
import { ouvrirPlaylist } from "./ouvrir.js";
import { creerClic } from "./sons.js";

const $ = (s) => document.querySelector(s);
const scene = $(".scene");
const titre = $(".titre");
const titreTexte = $(".titre-texte");
const position = $(".position");
const annonce = $(".annonce");
const molette = $(".molette");
const boutonSon = $(".son");
const toast = $(".toast");

const n = playlists.length;
const clic = creerClic();
const SEUIL = 8; // px avant qu'un geste devienne une rotation ou un glissement
let index = 0;
let son = false;
try { son = localStorage.getItem("baladeur.son") === "1"; } catch {}

// ---------- Pochettes ----------
const pochettes = playlists.map((p, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "pochette";
  b.setAttribute("aria-label", p.titre);
  const img = document.createElement("img");
  img.src = p.pochette;
  img.alt = `Pochette : ${p.titre}`;
  img.decoding = "async";
  img.draggable = false;
  const reflet = img.cloneNode();
  reflet.className = "reflet";
  reflet.alt = "";
  reflet.setAttribute("aria-hidden", "true");
  b.append(img, reflet);
  b.addEventListener("click", () => (i === index ? ouvrir() : aller(i)));
  scene.append(b);
  return b;
});

molette.setAttribute("aria-valuemax", String(n));

function afficher() {
  pochettes.forEach((b, i) => {
    const pl = placement(i - index);
    b.style.setProperty("--x", pl.x);
    b.style.setProperty("--r", pl.rotation);
    b.style.setProperty("--s", pl.echelle);
    b.style.setProperty("--o", pl.opacite);
    b.style.zIndex = pl.z;
    b.style.visibility = pl.opacite === 0 ? "hidden" : "visible";
    b.tabIndex = i === index ? 0 : -1;
    b.setAttribute("aria-current", String(i === index));
  });
  const p = playlists[index];
  titreTexte.textContent = p.titre;
  titre.classList.remove("defile");
  if (titreTexte.offsetWidth > titre.clientWidth) {
    titre.classList.add("defile");
    titre.style.setProperty("--duree", `${Math.max(8, p.titre.length * 0.22)}s`);
  }
  position.textContent = `${index + 1} / ${n}`;
  molette.setAttribute("aria-valuenow", String(index + 1));
  molette.setAttribute("aria-valuetext", `${index + 1} sur ${n} : ${p.titre}`);
}

function aller(nouvel) {
  const i = borner(nouvel, n);
  if (i === index) return;
  index = i;
  afficher();
  annonce.textContent = `${index + 1} sur ${n} : ${playlists[index].titre}`;
  navigator.vibrate?.(8);
  if (son) clic.jouer();
}

function ouvrir() {
  ouvrirPlaylist(playlists[index]);
}

// ---------- Molette : rotation du doigt sur l'anneau ----------
const compteur = creerCompteur(30);
let geste = null;

function centreMolette() {
  const r = molette.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}

molette.addEventListener("pointerdown", (e) => {
  if (e.target.closest(".centre")) return;
  const [cx, cy] = centreMolette();
  geste = { id: e.pointerId, x: e.clientX, y: e.clientY, cx, cy, tourne: false };
  compteur.debuter(angleDepuis(e.clientX, e.clientY, cx, cy));
});

molette.addEventListener("pointermove", (e) => {
  if (!geste || e.pointerId !== geste.id) return;
  if (e.buttons === 0) { geste = null; return; } // bouton relâché hors de la molette
  if (!geste.tourne) {
    if (Math.hypot(e.clientX - geste.x, e.clientY - geste.y) < SEUIL) return;
    geste.tourne = true;
    // Capturé seulement après le seuil : un simple appui reste un clic sur le bouton.
    molette.setPointerCapture(e.pointerId);
  }
  const crans = compteur.avancer(angleDepuis(e.clientX, e.clientY, geste.cx, geste.cy));
  for (let k = 0; k < Math.abs(crans); k++) aller(index + Math.sign(crans));
});

const finGeste = (e) => { if (geste && e.pointerId === geste.id) geste = null; };
molette.addEventListener("pointerup", finGeste);
molette.addEventListener("pointercancel", finGeste);

$(".m-prec").addEventListener("click", () => aller(index - 1));
$(".m-suiv").addEventListener("click", () => aller(index + 1));
$(".m-lire").addEventListener("click", ouvrir);
$(".centre").addEventListener("click", ouvrir);

let minuterieToast;
$(".m-menu").addEventListener("click", () => {
  toast.textContent = "bientôt : photos, à propos";
  toast.hidden = false;
  clearTimeout(minuterieToast);
  minuterieToast = setTimeout(() => (toast.hidden = true), 2500);
});

// ---------- Glissement horizontal sur les pochettes ----------
let glisse = null;
scene.addEventListener("pointerdown", (e) => {
  glisse = { id: e.pointerId, x: e.clientX, depart: e.clientX, actif: false };
});
scene.addEventListener("pointermove", (e) => {
  if (!glisse || e.pointerId !== glisse.id) return;
  if (e.buttons === 0) { glisse = null; return; } // bouton relâché hors de l'écran
  if (!glisse.actif) {
    if (Math.abs(e.clientX - glisse.depart) < SEUIL) return;
    glisse.actif = true;
    scene.setPointerCapture(e.pointerId);
  }
  const pas = Math.trunc((glisse.x - e.clientX) / 50);
  if (pas) {
    glisse.x -= pas * 50;
    for (let k = 0; k < Math.abs(pas); k++) aller(index + Math.sign(pas));
  }
});
const finGlisse = (e) => { if (glisse && e.pointerId === glisse.id) glisse = null; };
scene.addEventListener("pointerup", finGlisse);
scene.addEventListener("pointercancel", finGlisse);

// ---------- Clavier ----------
molette.addEventListener("keydown", (e) => {
  const actions = {
    ArrowRight: () => aller(index + 1), ArrowDown: () => aller(index + 1),
    ArrowLeft: () => aller(index - 1), ArrowUp: () => aller(index - 1),
    Home: () => aller(0), End: () => aller(n - 1),
    Enter: ouvrir, " ": ouvrir,
  };
  if (actions[e.key]) { e.preventDefault(); actions[e.key](); }
});

// ---------- Son ----------
function afficherSon() {
  boutonSon.textContent = son ? "🔈" : "🔇";
  boutonSon.setAttribute("aria-pressed", String(son));
}
boutonSon.addEventListener("click", () => {
  son = !son;
  try { localStorage.setItem("baladeur.son", son ? "1" : "0"); } catch {}
  afficherSon();
  if (son) clic.jouer();
});

afficherSon();
afficher();
addEventListener("resize", afficher);
