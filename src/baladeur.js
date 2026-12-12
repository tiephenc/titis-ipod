// Interactions du baladeur.
// Vues : carrousel (au départ) ⇄ aperçu → ouverture de Spotify.
// MENU mène au menu principal : playlists, humeurs, top artists, top albums.
import playlists from "../donnees/playlists.js";
import tops from "../donnees/tops.js";
import { creerListe, entreesMenu } from "./menu-ipod.js";
import { angleDepuis, creerCompteur, dansZoneMorte, creerGarde } from "./molette.js";
import { borner, placement } from "./carrousel.js";
import { ouvrirPlaylist } from "./ouvrir.js";
import { clic, brancherBoutonSon } from "./son.js";
import { formaterDuree, libelleTitres, resumerArtistes } from "./apercu.js";

const $ = (s) => document.querySelector(s);
const scene = $(".scene");
const titre = $(".titre");
const position = $(".position");
const annonce = $(".annonce");
const molette = $(".molette");
const vueApercu = $(".vue-apercu");

const n = playlists.length;
const SEUIL = 8; // px avant qu'un geste devienne une rotation ou un glissement
const reduit = matchMedia("(prefers-reduced-motion: reduce)");
// Un double appui ne doit pas sauter l'aperçu : le second appui n'est pris qu'après 450 ms.
const garde = creerGarde(450);

let vue = "carrousel";
let index = 0; // playlist sélectionnée
// Réponses à « how do YOU feel? » : une par playlist qui a une humeur, puis « parcourir ».
const PARCOURIR = "wtf just let me browse man";
const reponses = [
  ...playlists.flatMap((p, i) => (p.humeur ? [{ texte: p.humeur, playlist: i }] : [])),
  { texte: PARCOURIR, playlist: null },
];

function annoncer(texte) { annonce.textContent = texte; }
function retour() { navigator.vibrate?.(8); clic(); }

function montrerVue(nom) {
  vue = nom;
  for (const v of document.querySelectorAll(".vue")) {
    v.hidden = v.dataset.vue !== (nom === "ouverture" ? "apercu" : nom);
  }
  if (nom === "carrousel") afficherCarrousel();
  majMoletteAria();
}

// Listes de l'écran, selon la vue.
const humeurs = creerListe($(".humeurs"), "humeur");
const menuPrincipal = creerListe($(".menu-ipod"), "menu");
const classement = creerListe($(".classement"), "top");
const listes = { humeurs, menu: menuPrincipal, classement };
const listeActive = () => listes[vue] ?? null;

function majMoletteAria() {
  const l = listeActive();
  const [valeur, max, texte] = l
    ? [l.choix + 1, l.taille, l.texte()]
    : [index + 1, n, playlists[index].titre];
  molette.setAttribute("aria-valuemax", String(max));
  molette.setAttribute("aria-valuenow", String(valeur));
  molette.setAttribute("aria-valuetext", `${valeur} sur ${max} : ${texte}`);
}

// ---------- 2. Humeurs ----------
humeurs.remplir(reponses, (r, li) => {
  li.textContent = r.texte;
  li.dataset.texte = r.texte;
  if (r.playlist === null) li.className = "parcourir";
}, () => validerHumeur());

function validerHumeur() {
  const { playlist } = reponses[humeurs.choix];
  if (playlist === null) {
    montrerVue("carrousel");
    return;
  }
  index = playlist;
  montrerVue("carrousel");
  montrerApercu(true);
}

// ---------- Menu principal et tops ----------
const TITRES_TOPS = { artistes: "top artists this month", albums: "top albums this month" };
menuPrincipal.remplir(entreesMenu(tops), (e, li) => {
  li.textContent = e.texte;
  li.dataset.texte = e.texte;
}, (i) => {
  const { vers } = entreesMenu(tops)[i];
  if (vers === "carrousel" || vers === "humeurs") montrerVue(vers);
  else if (vers === "annee") montrerAnnee();
  else montrerClassement(vers);
  if (vers === "humeurs") annoncer("how do you feel? Choisissez une humeur avec la molette.");
});

function montrerClassement(type) {
  const elements = tops[type] ?? [];
  $(".classement-titre").textContent = TITRES_TOPS[type];
  classement.remplir(elements, (e, li) => {
    const nom = e.nom ?? e.titre;
    li.dataset.texte = e.artiste ? `${nom}, ${e.artiste}` : nom;
    const img = document.createElement("img");
    img.src = e.image || "";
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    if (!e.image) img.hidden = true;
    const rang = document.createElement("span");
    rang.className = "top-rang";
    rang.textContent = String(elements.indexOf(e) + 1);
    const texte = document.createElement("span");
    texte.className = "top-texte";
    const t = document.createElement("span");
    t.className = "top-nom";
    t.textContent = nom;
    texte.append(t);
    if (e.artiste) {
      const a = document.createElement("small");
      a.textContent = e.artiste;
      texte.append(a);
    }
    li.append(rang, img, texte);
  }, (i) => {
    ouvrirAvecChargement(elements[i], "classement");
  });
  montrerVue("classement");
  annoncer(`${TITRES_TOPS[type]} : ${elements.length} éléments. Tournez la molette, appuyez pour écouter.`);
}

// Album de l'année : une seule pochette, en grand.
function montrerAnnee() {
  const a = tops.albumAnnee;
  const img = $(".annee-pochette");
  img.src = a.image;
  img.alt = `Pochette : ${a.titre}`;
  img.hidden = !a.image;
  $(".annee-titre").textContent = a.titre;
  $(".annee-artiste").textContent = a.artiste;
  montrerVue("annee");
  annoncer(`Album of my year : ${a.titre}, ${a.artiste}. Appuyez pour écouter sur Spotify.`);
}
function ecouterAnnee() {
  ouvrirAvecChargement(tops.albumAnnee, "annee");
}
$(".vue-annee").addEventListener("click", ecouterAnnee);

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

// Écran de chargement commun : playlists, tops et album de l'année.
let minuterieOuverture;
let origineOuverture = null; // vue où revenir ; null : l'aperçu de la playlist
function demarrerChargement(cible) {
  montrerVue("ouverture");
  vueApercu.classList.add("ouverture");
  $(".chargement").hidden = false;
  annoncer("Great choice! Ouverture de Spotify…");
  retour();
  minuterieOuverture = setTimeout(() => ouvrirPlaylist(cible), reduit.matches ? 200 : 850);
}
function lancerOuverture() {
  if (!garde.ouvert()) return;
  origineOuverture = null;
  demarrerChargement(playlists[index]);
}
function ouvrirAvecChargement(e, origine) {
  origineOuverture = origine;
  $(".apercu-reco").hidden = true;
  const img = $(".apercu-pochette");
  img.src = e.image || "";
  img.alt = `${e.artiste === undefined ? "Photo" : "Pochette"} : ${e.nom ?? e.titre}`;
  $(".apercu-titre").textContent = e.nom ?? e.titre;
  $(".apercu-stats").textContent = e.artiste ?? "";
  $(".apercu-artistes").textContent = "";
  demarrerChargement(e);
}
function quitterOuverture() {
  clearTimeout(minuterieOuverture);
  vueApercu.classList.remove("ouverture");
  $(".chargement").hidden = true;
  if (origineOuverture) montrerVue(origineOuverture);
  else montrerApercu();
}

// Retour sur la page après Spotify : on retrouve l'écran d'où l'on venait.
function revenir() {
  if (vue !== "ouverture" || document.visibilityState !== "visible") return;
  quitterOuverture();
}
document.addEventListener("visibilitychange", () => setTimeout(revenir, 1200));
addEventListener("pageshow", (e) => { if (e.persisted) revenir(); });

/** Appui « lecture » (bouton central, ▶❙❙, Entrée, pochette du centre). */
function appuyer() {
  if (listeActive()) return listeActive().valider();
  if (vue === "annee") return ecouterAnnee();
  if (vue === "carrousel") return montrerApercu();
  if (vue === "apercu") return lancerOuverture();
}

/** Un cran de molette, de ◀◀/▶▶ ou de flèche. */
function avancer(sens) {
  const l = listeActive();
  if (l) { if (l.choisir(l.choix + sens)) { majMoletteAria(); retour(); } return; }
  if (vue === "ouverture") return;
  aller(index + sens);
}

function menu() {
  if (vue === "ouverture") return quitterOuverture();
  if (vue === "apercu") return montrerVue("carrousel");
  if (vue === "carrousel") { montrerVue("menu"); annoncer("Menu : playlists, humeurs, tops."); return; }
  if (vue === "menu") return montrerVue("carrousel");
  if (vue === "humeurs" || vue === "classement" || vue === "annee") return montrerVue("menu");
}

vueApercu.addEventListener("click", () => { if (vue === "apercu") lancerOuverture(); });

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

brancherBoutonSon($("#ipod .son"));
montrerVue("carrousel");
addEventListener("resize", () => { if (vue === "carrousel") afficherCarrousel(); });
