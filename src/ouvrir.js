// Ouvre une playlist : d'abord l'appli Spotify (lien spotify:), puis la page
// open.spotify.com si l'appli ne s'est pas ouverte (navigateur intégré d'Instagram, ordinateur…).

export function ouvrirPlaylist(
  p,
  {
    aller = (u) => location.assign(u),
    estVisible = () => document.visibilityState === "visible",
    attendre = (ms, f) => setTimeout(f, ms),
  } = {}
) {
  aller(p.appli);
  attendre(900, () => {
    if (estVisible()) aller(p.lien);
  });
}
