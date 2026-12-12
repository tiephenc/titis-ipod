// Fil vertical façon Reels : un écran par section, du contact pro au blog.
// Pensé pour le navigateur d'Instagram : défilement natif vertical, aucun geste horizontal,
// aucune fenêtre par-dessus, et les animations des écrans invisibles sont en pause.

export const ECRANS = ["contact", "ipod", "camescope", "tele", "telephone", "blog"];

export function ecranDepuisAdresse(hash) {
  const id = String(hash).replace(/^#/, "");
  return ECRANS.includes(id) ? id : "contact";
}

export function demarrerFil() {
  const fil = document.querySelector(".fil");
  const ecrans = ECRANS.map((id) => document.getElementById(id)).filter(Boolean);
  const points = [...document.querySelectorAll(".rail a")];
  let actif = null;

  function marquer(id) {
    if (id === actif) return;
    actif = id;
    for (const e of ecrans) e.classList.toggle("actif", e.id === id);
    for (const a of points) {
      if (a.hash === `#${id}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
    const adresse = id === "contact" ? location.pathname + location.search : `#${id}`;
    if ((location.hash || "#contact") !== `#${id}`) history.replaceState(null, "", adresse);
    document.dispatchEvent(new CustomEvent("objet-visible", { detail: { id } }));
  }

  const observateur = new IntersectionObserver(
    (entrees) => { for (const e of entrees) if (e.isIntersecting) marquer(e.target.id); },
    { root: fil, threshold: 0.6 }
  );
  ecrans.forEach((e) => observateur.observe(e));

  const aller = (id, doux) => {
    const cible = document.getElementById(id);
    if (cible) fil.scrollTo({ top: cible.offsetTop, behavior: doux ? "smooth" : "instant" });
  };
  for (const a of points) {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      aller(a.hash.slice(1), !matchMedia("(prefers-reduced-motion: reduce)").matches);
    });
  }
  document.querySelector(".suite")?.addEventListener("click", (e) => {
    e.preventDefault();
    aller("ipod", true);
  });
  addEventListener("hashchange", () => aller(ecranDepuisAdresse(location.hash), true));

  aller(ecranDepuisAdresse(location.hash), false);
}
