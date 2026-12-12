// Étagère d'objets : défilement horizontal aimanté, dock, une adresse par objet.

export const OBJETS = ["ipod", "camescope", "tele", "telephone", "blog"];

export function objetDepuisAdresse(hash) {
  const id = String(hash).replace(/^#/, "");
  return OBJETS.includes(id) ? id : "ipod";
}

/** Branche l'étagère sur la page. Émet « objet-visible » (detail.id) à chaque objet affiché. */
export function demarrerEtagere() {
  const etagere = document.querySelector(".etagere");
  // Objets réellement présents sur la page (les autres arrivent au fil de la construction).
  const presents = OBJETS.filter((id) => document.getElementById(id));
  document.body.classList.toggle("objet-unique", presents.length < 2);
  const liens = [...document.querySelectorAll(".dock a[href^='#']")];
  const reduit = matchMedia("(prefers-reduced-motion: reduce)");
  let courant = null;

  const aller = (id, doux) => {
    const i = Math.max(0, presents.indexOf(id));
    etagere.scrollTo({ left: i * etagere.clientWidth, behavior: doux && !reduit.matches ? "smooth" : "instant" });
  };

  function marquer(id) {
    if (id === courant) return;
    courant = id;
    for (const a of liens) {
      if (a.hash === `#${id}`) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
    if (location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
    document.dispatchEvent(new CustomEvent("objet-visible", { detail: { id } }));
  }

  const observateur = new IntersectionObserver(
    (entrees) => {
      for (const e of entrees) if (e.isIntersecting) marquer(e.target.id);
    },
    { root: etagere, threshold: 0.6 }
  );
  for (const id of presents) observateur.observe(document.getElementById(id));

  for (const a of liens) {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      aller(a.hash.slice(1), true);
    });
  }

  // Adresse modifiée à la main (ou lien interne) : on y va.
  addEventListener("hashchange", () => aller(objetDepuisAdresse(location.hash), true));
  // Après une rotation ou un redimensionnement, on reste sur le même objet.
  addEventListener("resize", () => { if (courant) aller(courant, false); });

  aller(objetDepuisAdresse(location.hash), false);
}
