// Étagère d'objets : défilement horizontal aimanté, une adresse par objet,
// et une vue d'ensemble (bouton ou pincement) qui montre tous les objets d'un coup.
import { clic } from "./son.js";

export const OBJETS = ["ipod", "camescope", "tele", "telephone", "blog"];

export function objetDepuisAdresse(hash) {
  const id = String(hash).replace(/^#/, "");
  return OBJETS.includes(id) ? id : "ipod";
}

/** Deux doigts qui se rapprochent d'au moins 30 % : on ouvre la vue d'ensemble. */
export function estPincement(distanceDepart, distance) {
  return distanceDepart > 0 && distance / distanceDepart <= 0.7;
}

/** Branche l'étagère sur la page. Émet « objet-visible » (detail.id) à chaque objet affiché. */
export function demarrerEtagere() {
  const etagere = document.querySelector(".etagere");
  const navigation = document.querySelector(".navigation");
  const pilule = document.querySelector(".nav-pilule");
  const points = [...document.querySelectorAll(".nav-points i")];
  const nomCourant = document.querySelector(".nav-nom");
  const ensemble = document.querySelector(".ensemble");
  const minis = [...ensemble.querySelectorAll(".mini")];
  const presents = OBJETS.filter((id) => document.getElementById(id));
  const reduit = matchMedia("(prefers-reduced-motion: reduce)");
  let courant = null;

  const aller = (id, doux) => {
    const i = Math.max(0, presents.indexOf(id));
    etagere.scrollTo({ left: i * etagere.clientWidth, behavior: doux && !reduit.matches ? "smooth" : "instant" });
  };

  function marquer(id) {
    if (id === courant) return;
    courant = id;
    const i = presents.indexOf(id);
    points.forEach((p, n) => p.classList.toggle("actif", n === i));
    for (const a of minis) {
      if (a.hash === `#${id}`) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
    nomCourant.textContent = minis.find((a) => a.hash === `#${id}`)?.dataset.nom ?? id;
    if (location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
    document.dispatchEvent(new CustomEvent("objet-visible", { detail: { id } }));
  }

  const observateur = new IntersectionObserver(
    (entrees) => { for (const e of entrees) if (e.isIntersecting) marquer(e.target.id); },
    { root: etagere, threshold: 0.6 }
  );
  for (const id of presents) observateur.observe(document.getElementById(id));

  // ---------- Vue d'ensemble ----------
  const estOuverte = () => !ensemble.hidden;

  function ouvrirEnsemble() {
    if (estOuverte()) return;
    navigator.vibrate?.(10);
    clic();
    ensemble.hidden = false;
    document.body.classList.add("ensemble-ouvert");
    etagere.inert = true;
    navigation.inert = true;
    pilule.setAttribute("aria-expanded", "true");
    (minis.find((a) => a.hash === `#${courant}`) ?? minis[0]).focus({ preventScroll: true });
  }

  function fermerEnsemble(id) {
    if (!estOuverte()) return;
    const depuis = id && minis.find((a) => a.hash === `#${id}`)?.getBoundingClientRect();
    ensemble.hidden = true;
    document.body.classList.remove("ensemble-ouvert");
    etagere.inert = false;
    navigation.inert = false;
    pilule.setAttribute("aria-expanded", "false");
    if (id) aller(id, false);
    // L'objet choisi grandit depuis sa miniature.
    if (depuis && !reduit.matches) {
      const origine = `${depuis.left + depuis.width / 2}px ${depuis.top + depuis.height / 2}px`;
      etagere.animate(
        [
          { transform: "scale(.28)", opacity: 0.2, transformOrigin: origine },
          { transform: "none", opacity: 1, transformOrigin: origine },
        ],
        { duration: 380, easing: "cubic-bezier(.2,.9,.3,1.1)" }
      );
    }
    pilule.focus({ preventScroll: true });
  }

  pilule.addEventListener("click", ouvrirEnsemble);
  for (const a of minis) {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      navigator.vibrate?.(10);
      clic();
      fermerEnsemble(a.hash.slice(1));
    });
  }
  // Un appui à côté des objets referme sans changer d'objet.
  ensemble.addEventListener("click", (e) => { if (!e.target.closest(".mini, button")) fermerEnsemble(); });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && estOuverte()) fermerEnsemble();
  });
  document.addEventListener("fermer-ensemble", () => fermerEnsemble());

  // Pincement à deux doigts n'importe où sur l'étagère.
  const ecart = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  let ecartDepart = 0;
  etagere.addEventListener("touchstart", (e) => { ecartDepart = e.touches.length === 2 ? ecart(e.touches) : 0; }, { passive: true });
  etagere.addEventListener("touchmove", (e) => {
    if (e.touches.length !== 2 || !ecartDepart) return;
    e.preventDefault(); // pas de zoom du navigateur pendant le geste
    if (estPincement(ecartDepart, ecart(e.touches))) { ecartDepart = 0; ouvrirEnsemble(); }
  }, { passive: false });

  // Adresse modifiée à la main (ou lien interne) : on y va.
  addEventListener("hashchange", () => aller(objetDepuisAdresse(location.hash), true));
  // Après une rotation ou un redimensionnement, on reste sur le même objet.
  addEventListener("resize", () => { if (courant) aller(courant, false); });

  aller(objetDepuisAdresse(location.hash), false);
}
