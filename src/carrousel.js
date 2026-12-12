// Logique du carrousel, sans DOM : bornes et position de chaque pochette.

export function borner(i, n) {
  return Math.min(Math.max(i, 0), n - 1);
}

/**
 * Position d'une pochette selon son décalage par rapport à la pochette sélectionnée.
 * x est en pourcentage de la largeur de l'écran.
 */
export function placement(decalage) {
  if (decalage === 0) return { x: 0, rotation: 0, echelle: 1, z: 10, opacite: 1 };
  const sens = Math.sign(decalage);
  const distance = Math.abs(decalage);
  return {
    x: sens * (42 + (distance - 1) * 12),
    rotation: -sens * 55,
    echelle: 0.62,
    z: 10 - distance,
    opacite: distance > 3 ? 0 : distance === 3 ? 0.5 : 1,
  };
}
