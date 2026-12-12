// Accueil en pile de cartes : la carte pro en haut, puis une carte par objet.
// Toucher une carte déplie l'objet en plein écran ; « cards » ou un glissement vers le bas le range.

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
  const cartes = [...document.querySelectorAll(".carte[data-objet]")];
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

  // Lien direct vers un objet (#blog) : il s'ouvre tout de suite, sans animation.
  const initial = objetDepuisAdresse(location.hash);
  if (initial) afficher(initial, false);
}
