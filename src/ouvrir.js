// Ouvre une playlist, un artiste ou un album par le lien web open.spotify.com.
// Sur téléphone, ce lien ouvre directement l'appli si elle est installée, sans
// question « Open Spotify? » ; sinon le lecteur web. Un seul temps, sans lien
// spotify: ni repli minuté : annuler une question ne peut plus rien ouvrir.

export function ouvrirPlaylist(p, { aller = (u) => location.assign(u) } = {}) {
  if (String(p.lien).startsWith("https://open.spotify.com/")) aller(p.lien);
}
