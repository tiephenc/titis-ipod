// Logique de la molette, sans DOM : angle du doigt et crans franchis.

const DEG = 180 / Math.PI;

/** Angle en degrés dans ]-180, 180] : 0 en haut, croissant dans le sens horaire. */
export function angleDepuis(x, y, cx, cy) {
  const a = Math.atan2(x - cx, cy - y) * DEG;
  return a === -180 ? 180 : a + 0; // + 0 évite -0
}

/** Ramène une différence d'angle dans ]-180, 180]. */
function ecart(de, vers) {
  let d = (vers - de) % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

/** Compte les crans entiers franchis (positif = sens horaire), le reste est cumulé. */
export function creerCompteur(pas = 30) {
  let precedent = 0;
  let cumul = 0;
  return {
    debuter(angle) {
      precedent = angle;
      cumul = 0;
    },
    avancer(angle) {
      cumul += ecart(precedent, angle);
      precedent = angle;
      const crans = Math.trunc(cumul / pas);
      cumul -= crans * pas;
      return crans + 0;
    },
  };
}
