// Interactions du baladeur.
// Vues : intro → humeurs → carrousel ⇄ aperçu → ouverture de Spotify.
import playlists from "../donnees/playlists.js";
import { angleDepuis, creerCompteur, dansZoneMorte, creerGarde } from "./molette.js";
import { borner, placement } from "./carrousel.js";
import { ouvrirPlaylist } from "./ouvrir.js";
import { creerClic } from "./sons.js";
import { formaterDuree, libelleTitres, resumerArtistes } from "./apercu.js";

const $ = (s) => document.querySelector(s);
const scene = $(".scene");
const titre = $(".titre");
const position = $(".position");
const annonce = $(".annonce");
const molette = $(".molette");
const boutonSon = $(".son");
const listeHumeurs = $(".humeurs");
const vueApercu = $(".vue-apercu");

const n = playlists.length;
const clic = creerClic();
const SEUIL = 8; // px avant qu'un geste devienne une rotation ou un glissement
const INTRO = "I only have 7 moods in this life";
const reduit = matchMedia("(prefers-reduced-motion: reduce)");
// Un double appui ne doit pas sauter l'aperçu : le second appui n'est pris qu'après 450 ms.
const garde = creerGarde(450);

let vue = "intro";
let index = 0; // playlist sélectionnée
// Réponses à « how do YOU feel? » : une par playlist qui a une humeur, puis « parcourir ».
const PARCOURIR = "wtf just let me browse man";
const reponses = [
  ...playlists.flatMap((p, i) => (p.humeur ? [{ texte: p.humeur, playlist: i }] : [])),
  { texte: PARCOURIR, playlist: null },
];
let choixHumeur = 0; // ligne sélectionnée dans la liste des réponses
let son = false;
try { son = localStorage.getItem("baladeur.son") === "1"; } catch {}

function annoncer(texte) { annonce.textContent = texte; }
function retour() { navigator.vibrate?.(8); if (son) clic.jouer(); }

function montrerVue(nom) {
  vue = nom;
  for (const v of document.querySelectorAll(".vue")) {
    v.hidden = v.dataset.vue !== (nom === "ouverture" ? "apercu" : nom);
  }
  if (nom === "carrousel") afficherCarrousel();
  majMoletteAria();
}

function majMoletteAria() {
  const [valeur, max, texte] =
    vue === "humeurs"
      ? [choixHumeur + 1, reponses.length, reponses[choixHumeur].texte]
      : [index + 1, n, playlists[index].titre];
  molette.setAttribute("aria-valuemax", String(max));
  molette.setAttribute("aria-valuenow", String(valeur));
  molette.setAttribute("aria-valuetext", `${valeur} sur ${max} : ${texte}`);
}

// ---------- 1. Intro ----------
let minuterieIntro;
function lancerIntro() {
  const el = $(".intro-texte");
  if (reduit.matches) {
    el.textContent = INTRO;
    minuterieIntro = setTimeout(finIntro, 1800);
    return;
  }
  let i = 0;
  const taper = () => {
    el.textContent = INTRO.slice(0, ++i);
    minuterieIntro = setTimeout(i < INTRO.length ? taper : finIntro, i < INTRO.length ? 55 : 1100);
  };
  minuterieIntro = setTimeout(taper, 350);
}
function finIntro() {
  if (vue !== "intro") return;
  clearTimeout(minuterieIntro);
  montrerVue("humeurs");
  annoncer("how do you feel? Choisissez une humeur avec la molette.");
}

// ---------- 2. Humeurs ----------
const lignes = reponses.map((r, i) => {
  const li = document.createElement("li");
  li.id = `humeur-${i}`;
  li.role = "option";
  li.textContent = r.texte;
  if (r.playlist === null) li.className = "parcourir";
  li.addEventListener("click", () => { choisirLigne(i); validerHumeur(); });
  listeHumeurs.append(li);
  return li;
});

function choisirLigne(i) {
  const j = borner(i, reponses.length);
  if (j === choixHumeur && lignes[j].getAttribute("aria-selected") === "true") return false;
  choixHumeur = j;
  lignes.forEach((li, k) => li.setAttribute("aria-selected", String(k === j)));
  listeHumeurs.setAttribute("aria-activedescendant", lignes[j].id);
  lignes[j].scrollIntoView({ block: "nearest" });
  majMoletteAria();
  return true;
}

function validerHumeur() {
  const { playlist } = reponses[choixHumeur];
  if (playlist === null) {
    montrerVue("carrousel");
    return;
  }
  index = playlist;
  montrerVue("carrousel");
  montrerApercu(true);
}

// ---------- 3. Carrousel ----------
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
  b.addEventListener("click", () => (i === index ? appuyer() : aller(i)));
  scene.append(b);
  return b;
});

/** Titre toujours entier : la police rétrécit jusqu'à ce qu'il tienne. */
function ajusterTitre() {
  let taille = 15;
  titre.style.fontSize = `${taille}px`;
  while (titre.scrollHeight > titre.clientHeight + 1 && taille > 8) {
    taille -= 0.5;
    titre.style.fontSize = `${taille}px`;
  }
}

function afficherCarrousel() {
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
  titre.textContent = playlists[index].titre;
  ajusterTitre();
  position.textContent = `${index + 1} / ${n}`;
  majMoletteAria();
}

function aller(nouvel) {
  if (vue === "apercu") montrerVue("carrousel");
  if (vue !== "carrousel") return;
  const i = borner(nouvel, n);
  if (i === index) return;
  index = i;
  afficherCarrousel();
  annoncer(`${index + 1} sur ${n} : ${playlists[index].titre}`);
  retour();
}

// ---------- 4. Aperçu, puis ouverture ----------
function montrerApercu(recommande = false) {
  const p = playlists[index];
  const a = p.apercu;
  $(".apercu-reco").hidden = !recommande;
  const img = $(".apercu-pochette");
  img.src = p.pochette;
  img.alt = `Pochette : ${p.titre}`;
  $(".apercu-titre").textContent = p.titre;
  $(".apercu-stats").textContent = !a
    ? "preview unavailable"
    : a.titres === 0
      ? "empty for now… come back soon"
      : `${libelleTitres(a.titres)} · ${formaterDuree(a.dureeMs)}`;
  $(".apercu-artistes").textContent = a && a.artistes.length ? `feat. ${resumerArtistes(a.artistes)}` : "";
  vueApercu.classList.remove("ouverture");
  $(".chargement").hidden = true;
  montrerVue("apercu");
  garde.armer();
  annoncer(`${recommande ? "Recommandée : " : "Aperçu : "}${p.titre}. ${$(".apercu-stats").textContent}. Appuyez encore pour écouter sur Spotify.`);
  retour();
}

let minuterieOuverture;
function lancerOuverture() {
  if (!garde.ouvert()) return;
  montrerVue("ouverture");
  vueApercu.classList.add("ouverture");
  $(".chargement").hidden = false;
  annoncer("Ouverture de Spotify…");
  retour();
  const p = playlists[index];
  minuterieOuverture = setTimeout(() => ouvrirPlaylist(p), reduit.matches ? 200 : 850);
}

// Retour sur la page après Spotify : on retrouve l'aperçu.
function revenir() {
  if (vue !== "ouverture" || document.visibilityState !== "visible") return;
  clearTimeout(minuterieOuverture);
  montrerApercu();
}
document.addEventListener("visibilitychange", () => setTimeout(revenir, 1200));
addEventListener("pageshow", (e) => { if (e.persisted) revenir(); });

/** Appui « lecture » (bouton central, ▶❙❙, Entrée, pochette du centre). */
function appuyer() {
  if (vue === "intro") return finIntro();
  if (vue === "humeurs") return validerHumeur();
  if (vue === "carrousel") return montrerApercu();
  if (vue === "apercu") return lancerOuverture();
}

/** Un cran de molette, de ◀◀/▶▶ ou de flèche. */
function avancer(sens) {
  if (vue === "intro") return finIntro();
  if (vue === "humeurs") { if (choisirLigne(choixHumeur + sens)) retour(); return; }
  if (vue === "ouverture") return;
  aller(index + sens);
}

function menu() {
  if (vue === "intro") return finIntro();
  if (vue === "ouverture") { clearTimeout(minuterieOuverture); return montrerApercu(); }
  if (vue === "apercu") return montrerVue("carrousel");
  if (vue === "carrousel") { montrerVue("humeurs"); return; }
  if (vue === "humeurs") { montrerVue("carrousel"); return; }
}

vueApercu.addEventListener("click", () => { if (vue === "apercu") lancerOuverture(); });
$(".vue-intro").addEventListener("click", finIntro);

// ---------- Molette : rotation du doigt sur l'anneau ----------
const compteur = creerCompteur(30);
let geste = null;

molette.addEventListener("pointerdown", (e) => {
  if (e.target.closest(".centre")) return;
  const r = molette.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  geste = { id: e.pointerId, x: e.clientX, y: e.clientY, cx, cy, rayon: r.width / 2, tourne: false };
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
  const angle = angleDepuis(e.clientX, e.clientY, geste.cx, geste.cy);
  // Près du centre l'angle bascule d'un coup : on repart de zéro au lieu de compter.
  if (dansZoneMorte(e.clientX, e.clientY, geste.cx, geste.cy, geste.rayon)) {
    compteur.debuter(angle);
    return;
  }
  const crans = compteur.avancer(angle);
  for (let k = 0; k < Math.abs(crans); k++) avancer(Math.sign(crans));
});

const finGeste = (e) => { if (geste && e.pointerId === geste.id) geste = null; };
molette.addEventListener("pointerup", finGeste);
molette.addEventListener("pointercancel", finGeste);

$(".m-prec").addEventListener("click", () => avancer(-1));
$(".m-suiv").addEventListener("click", () => avancer(1));
$(".m-lire").addEventListener("click", appuyer);
$(".centre").addEventListener("click", appuyer);
$(".m-menu").addEventListener("click", menu);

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
    ArrowRight: () => avancer(1), ArrowDown: () => avancer(1),
    ArrowLeft: () => avancer(-1), ArrowUp: () => avancer(-1),
    Enter: appuyer, " ": appuyer, Escape: menu,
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
choisirLigne(0);
lancerIntro();
addEventListener("resize", () => { if (vue === "carrousel") afficherCarrousel(); });
