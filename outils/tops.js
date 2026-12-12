// Mise en forme des tops Spotify (GET /me/top/artists et /me/top/tracks).
// Spotify ne classe pas les albums : on les déduit des morceaux les plus écoutés,
// chaque morceau comptant d'autant plus qu'il est haut dans le classement.

const MAX_ARTISTES = 8;
const MAX_ALBUMS = 8;
const lienSpotify = (o) => {
  const u = o?.external_urls?.spotify ?? "";
  return u.startsWith("https://open.spotify.com/") ? u : "";
};
// Image la plus proche de la taille voulue : 300 px suffisent pour les listes de l'iPod.
const image = (images = [], cible = 300) =>
  [...images].sort((a, b) => Math.abs((a.width ?? 0) - cible) - Math.abs((b.width ?? 0) - cible))[0]?.url ?? "";

function albumsDepuis(morceaux, cible = 300) {
  const scores = new Map();
  morceaux.forEach((m, rang) => {
    const al = m.album;
    if (!al?.id || al.album_type === "single") return;
    const deja = scores.get(al.id) ?? { album: al, score: 0, premier: rang };
    deja.score += morceaux.length - rang;
    scores.set(al.id, deja);
  });
  return [...scores.values()]
    .sort((a, b) => b.score - a.score || a.premier - b.premier)
    .map(({ album }) => ({
      titre: album.name ?? "",
      artiste: (album.artists ?? []).map((a) => a.name).join(", "),
      image: image(album.images, cible),
      lien: lienSpotify(album),
    }))
    .filter((a) => a.titre && a.lien);
}

// morceaux : 4 dernières semaines ; morceauxAnnee : la plus longue période de Spotify (environ un an).
export function lireTops({ artistes = [], morceaux = [], morceauxAnnee = [] }) {
  const tops = {
    artistes: artistes
      .map((a) => ({ nom: a.name ?? "", image: image(a.images), lien: lienSpotify(a) }))
      .filter((a) => a.nom && a.lien)
      .slice(0, MAX_ARTISTES),
  };
  tops.albums = albumsDepuis(morceaux).slice(0, MAX_ALBUMS);
  // Grand format : la pochette occupe tout l'écran de l'iPod.
  tops.albumAnnee = albumsDepuis(morceauxAnnee, 640)[0] ?? null;
  return tops;
}
