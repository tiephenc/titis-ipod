// Accueil : la carte pro, l'iPod jouable sur place, puis une galerie de musée des autres objets.
// Toucher une pièce la déplie en plein écran ; « ‹ back » ou un glissement vers le bas la range.

export const OBJETS = ["ipod", "camescope", "tele", "telephone", "blog"];

/** L'objet demandé par l'adresse (#tele…), ou null pour l'accueil. */
export function objetDepuisAdresse(hash) {
  const id = String(hash).replace(/^#/, "");
  return OBJETS.includes(id) ? id : null;
}

/** Glissement surtout vertical, vers le bas, d'au moins 70 px. */
export function estGlissementFermeture(dy, dx) {
  return dy >= 70 && Math.abs(dx) < dy;
}

const ARRONDI = "20px";

export function demarrerPile() {
  const cartes = [...document.querySelectorAll(".piece[data-objet]")];
  const barre = document.querySelector(".barre-objet");
  const nom = barre.querySelector(".barre-nom");
  const retour = barre.querySelector(".barre-retour");
  const accueil = document.querySelector(".accueil");
  const reduit = matchMedia("(prefers-reduced-motion: reduce)");
  let ouvert = null; // id de l'objet affiché
  let pousse = false; // l'ouverture a ajouté une entrée d'historique

  const section = (id) => document.getElementById(id);
  const carteDe = (id) => cartes.find((c) => c.dataset.objet === id);

  // Découpe correspondant à la carte, pour l'animation d'ouverture et de fermeture.
  function decoupe(id) {
    const r = carteDe(id)?.getBoundingClientRect();
    if (!r) return null;
    return `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round ${ARRONDI})`;
  }

  function afficher(id, anime = true) {
    if (id === "ipod") { // l'iPod vit sur l'accueil
      masquer();
      section(id).scrollIntoView({ behavior: anime && !reduit.matches ? "smooth" : "instant", block: "center" });
      return;
    }
    if (ouvert === id) return;
    if (ouvert) section(ouvert).classList.remove("ouvert");
    const depart = anime && decoupe(id);
    ouvert = id;
    const s = section(id);
    s.classList.add("ouvert");
    s.scrollTop = 0;
    document.body.classList.add("objet-ouvert");
    accueil.inert = true;
    barre.hidden = false;
    nom.textContent = carteDe(id)?.dataset.nom ?? id;
    if (depart && !reduit.matches) {
      s.animate([{ clipPath: depart }, { clipPath: `inset(0 0 0 0 round 0px)` }], {
        duration: 420, easing: "cubic-bezier(.2,.9,.25,1)",
      });
    }
    if (anime) navigator.vibrate?.(10);
    retour.focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent("objet-visible", { detail: { id } }));
  }

  function masquer() {
    if (!ouvert) return;
    const id = ouvert;
    const s = section(id);
    ouvert = null;
    accueil.inert = false;
    barre.hidden = true;
    document.body.classList.remove("objet-ouvert");
    const fin = decoupe(id);
    const terminer = () => s.classList.remove("ouvert");
    if (fin && !reduit.matches) {
      s.animate([{ clipPath: `inset(0 0 0 0 round 0px)` }, { clipPath: fin }], {
        duration: 320, easing: "cubic-bezier(.4,0,.6,1)",
      }).finished.then(terminer, terminer);
    } else terminer();
    carteDe(id)?.focus({ preventScroll: true });
  }

  function ouvrir(id) {
    history.pushState({ objet: id }, "", `#${id}`);
    pousse = true;
    afficher(id);
  }

  function fermer() {
    if (pousse) history.back(); // popstate fera le reste
    else {
      history.replaceState(null, "", location.pathname + location.search);
      masquer();
    }
  }

  for (const c of cartes) {
    c.addEventListener("click", (e) => {
      e.preventDefault();
      ouvrir(c.dataset.objet);
    });
  }
  retour.addEventListener("click", fermer);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && ouvert) fermer(); });
  addEventListener("popstate", () => {
    pousse = false;
    const id = objetDepuisAdresse(location.hash);
    if (id) afficher(id);
    else masquer();
  });

  // Glisser la barre vers le bas range l'objet dans la pile.
  let depart = null;
  barre.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    depart = { x: e.clientX, y: e.clientY };
    barre.setPointerCapture(e.pointerId);
  });
  barre.addEventListener("pointerup", (e) => {
    if (!depart) return;
    const ferme = estGlissementFermeture(e.clientY - depart.y, e.clientX - depart.x);
    depart = null;
    if (ferme) fermer();
  });
  barre.addEventListener("pointercancel", () => { depart = null; });

  // L'intro de l'iPod démarre quand on le voit vraiment.
  new IntersectionObserver((entrees) => {
    if (entrees.some((e) => e.isIntersecting) && !ouvert) {
      document.dispatchEvent(new CustomEvent("objet-visible", { detail: { id: "ipod" } }));
    }
  }, { threshold: 0.5 }).observe(section("ipod"));

  demarrerMusee(cartes, reduit);

  // Lien direct vers un objet (#blog) : il s'ouvre tout de suite, sans animation.
  const initial = objetDepuisAdresse(location.hash);
  if (initial) afficher(initial, false);
}

/** Galerie : la pièce au centre est éclairée, les points et les flèches suivent. */
function demarrerMusee(pieces, reduit) {
  const salle = document.querySelector(".musee-salle");
  const points = [...document.querySelectorAll(".musee-points i")];
  const prec = document.querySelector(".musee-prec");
  const suiv = document.querySelector(".musee-suiv");
  let actuelle = 0;

  const marquer = (i) => {
    actuelle = i;
    pieces.forEach((p, n) => p.classList.toggle("en-vue", n === i));
    points.forEach((p, n) => p.classList.toggle("actif", n === i));
    prec.disabled = i === 0;
    suiv.disabled = i === pieces.length - 1;
  };
  const obs = new IntersectionObserver((entrees) => {
    for (const e of entrees) if (e.isIntersecting) marquer(pieces.indexOf(e.target));
  }, { root: salle, threshold: 0.7 });
  pieces.forEach((p) => obs.observe(p));

  const aller = (i) => {
    const p = pieces[Math.max(0, Math.min(pieces.length - 1, i))];
    salle.scrollTo({ left: p.offsetLeft - (salle.clientWidth - p.offsetWidth) / 2, behavior: reduit.matches ? "instant" : "smooth" });
  };
  prec.addEventListener("click", () => aller(actuelle - 1));
  suiv.addEventListener("click", () => aller(actuelle + 1));
  marquer(0);
}
