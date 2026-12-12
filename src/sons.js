// Petit « clic » de molette, généré par le navigateur (aucun fichier son).

export function creerClic() {
  let contexte = null;
  return {
    jouer(frequence = 1900, duree = 0.015) {
      const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Ctx) return;
      contexte ??= new Ctx();
      if (contexte.state === "suspended") contexte.resume();
      const t = contexte.currentTime;
      const osc = contexte.createOscillator();
      const gain = contexte.createGain();
      osc.type = "square";
      osc.frequency.value = frequence;
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duree);
      osc.connect(gain).connect(contexte.destination);
      osc.start(t);
      osc.stop(t + duree + 0.005);
    },
  };
}
