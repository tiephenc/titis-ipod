// Mise en forme de l'aperçu d'une playlist (textes affichés en anglais, comme les titres).

export function formaterDuree(ms) {
  const minutes = Math.max(1, Math.round(ms / 60000));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function libelleTitres(n) {
  return `${n} ${n === 1 ? "track" : "tracks"}`;
}

export function resumerArtistes(artistes, max = 4) {
  const vus = artistes.slice(0, max).join(", ");
  const reste = artistes.length - max;
  return reste > 0 ? `${vus} + ${reste} more` : vus;
}
