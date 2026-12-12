// Mise en forme des tops Spotify (GET /me/top/artists et /me/top/tracks).
// Spotify ne classe pas les albums : on les déduit des morceaux les plus écoutés,
// chaque morceau comptant d'autant plus qu'il est haut dans le classement.

const MAX_ARTISTES = 8;
const MAX_ALBUMS = 8;
const lienSpotify = (o) => {
  const u = o?.external_urls?.spotify ?? "";
  return u.startsWith("https://open.spotify.com/") ? u : "";
};
// Image d'environ 300 px : nette sur l'iPod sans peser lourd.
const image = (images = []) =>
  [...images].sort((a, b) => Math.abs((a.width ?? 0) - 300) - Math.abs((b.width ?? 0) - 300))[0]?.url ?? "";

export function lireTops({ artistes = [], morceaux = [] }) {
  const tops = {
    artistes: artistes
      .map((a) => ({ nom: a.name ?? "", image: image(a.images), lien: lienSpotify(a) }))
      .filter((a) => a.nom && a.lien)
      .slice(0, MAX_ARTISTES),
  };
  const scores = new Map();
  morceaux.forEach((m, rang) => {
    const al = m.album;
    if (!al?.id || al.album_type === "single") return;
    const deja = scores.get(al.id) ?? { album: al, score: 0, premier: rang };
    deja.score += morceaux.length - rang;
    scores.set(al.id, deja);
  });
  tops.albums = [...scores.values()]
    .sort((a, b) => b.score - a.score || a.premier - b.premier)
    .map(({ album }) => ({
      titre: album.name ?? "",
      artiste: (album.artists ?? []).map((a) => a.name).join(", "),
      image: image(album.images),
      lien: lienSpotify(album),
    }))
    .filter((a) => a.titre && a.lien)
    .slice(0, MAX_ALBUMS);
  return tops;
}
