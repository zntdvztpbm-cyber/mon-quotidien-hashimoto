export const SYMPTOMES = [
  { id: "crampes", label: "Crampes, douleurs au ventre" },
  { id: "ballonnements", label: "Ballonnements" },
  { id: "fatigue", label: "Fatigue" },
  { id: "tete", label: "Maux de tête" },
  { id: "humeur", label: "Humeur changeante, irritabilité" },
  { id: "sucre", label: "Envies de sucre" },
  { id: "seins", label: "Seins sensibles" },
  { id: "acne", label: "Boutons, acné" },
  { id: "transit", label: "Transit perturbé" },
  { id: "sommeil", label: "Sommeil perturbé" },
];

export const FLUX = [
  { valeur: 1, label: "Léger" },
  { valeur: 2, label: "Moyen" },
  { valeur: 3, label: "Abondant" },
];

type Ligne = { jour: string; regles: boolean };

function ecart(a: string, b: string) {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
}

// Premiers jours de règles (un jour de règles sans règles la veille), puis durée moyenne du cycle.
export function prevision(lignes: Ligne[], aujourdhui: string, cycleHabituel?: number | null) {
  const jours = lignes.filter((l) => l.regles && l.jour <= aujourdhui).map((l) => l.jour).sort();
  const debuts = jours.filter((j, i) => i === 0 || ecart(jours[i - 1], j) > 2);
  if (debuts.length === 0) return null;
  const durees = debuts.slice(1).map((d, i) => ecart(debuts[i], d)).filter((d) => d >= 21 && d <= 45).slice(-6);
  const moyenne = durees.length ? Math.round(durees.reduce((s, d) => s + d, 0) / durees.length) : cycleHabituel || 28;
  const dernier = debuts[debuts.length - 1];
  let prochain = new Date(Date.parse(`${dernier}T00:00:00Z`) + moyenne * 86400000).toISOString().slice(0, 10);
  while (prochain < aujourdhui) prochain = new Date(Date.parse(`${prochain}T00:00:00Z`) + moyenne * 86400000).toISOString().slice(0, 10);
  return { dernier, moyenne, estimee: durees.length === 0, habituel: durees.length === 0 && !!cycleHabituel, prochain, dans: ecart(aujourdhui, prochain) };
}
