// Aperçu d'une playlist (nombre de titres, durée, artistes) lu dans la page publique
// du lecteur intégré Spotify (open.spotify.com/embed/playlist/<id>).
// Source non officielle : si son format change, on renvoie null et le site s'en passe.

export function extraireApercu(html) {
  const m = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(String(html));
  if (!m) return null;
  let entite;
  try {
    entite = JSON.parse(m[1])?.props?.pageProps?.state?.data?.entity;
  } catch {
    return null;
  }
  if (!entite || !Array.isArray(entite.trackList)) return null;
  const pistes = entite.trackList;
  const frequence = new Map();
  for (const p of pistes) {
    for (const nom of String(p.subtitle ?? "").split(/,\s*/)) {
      if (nom) frequence.set(nom, (frequence.get(nom) ?? 0) + 1);
    }
  }
  // Tri stable : à fréquence égale, l'ordre d'apparition est conservé.
  const artistes = [...frequence.entries()].sort((a, b) => b[1] - a[1]).map(([nom]) => nom);
  return {
    titres: pistes.length,
    dureeMs: pistes.reduce((s, p) => s + (Number(p.duration) || 0), 0),
    artistes,
  };
}
