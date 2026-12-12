// Ouvre une playlist : d'abord l'appli Spotify (lien spotify:), puis la page
// open.spotify.com si l'appli ne s'est pas ouverte (ordinateur, appli absente…).
// Dans le navigateur intégré d'Instagram, un lien spotify: peut afficher une page d'erreur
// qui bloque le repli : on y va donc directement par le lien web.

export function ouvrirPlaylist(
  p,
  {
    aller = (u) => location.assign(u),
    estVisible = () => document.visibilityState === "visible",
    attendre = (ms, f) => setTimeout(f, ms),
    ua = globalThis.navigator?.userAgent ?? "",
  } = {}
) {
  if (/Instagram/i.test(ua)) {
    aller(p.lien);
    return;
  }
  aller(p.appli);
  attendre(900, () => {
    if (estVisible()) aller(p.lien);
  });
}
