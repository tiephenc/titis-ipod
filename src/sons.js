// Petit « clic » de molette, généré par le navigateur (aucun fichier son).

export function creerClic() {
  let contexte = null;
  return {
    jouer() {
      const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Ctx) return;
      contexte ??= new Ctx();
      if (contexte.state === "suspended") contexte.resume();
      const t = contexte.currentTime;
      const osc = contexte.createOscillator();
      const gain = contexte.createGain();
      osc.type = "square";
      osc.frequency.value = 1900;
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.015);
      osc.connect(gain).connect(contexte.destination);
      osc.start(t);
      osc.stop(t + 0.02);
    },
  };
}
