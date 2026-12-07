// Phases du cycle menstruel (repères pour un cycle de 28 jours). Textes validés par Lou (sources PubMed :
// 10.1016/j.ajog.2023.01.017, 10.1016/j.fertnstert.2022.08.014, 10.1093/nutrit/nuae093, 10.1093/nutrit/nuae043).
export type Phase = { id: string; label: string; jours: string; debut: number; fin: number; texte: string; couleur: string; fond: string; toutes?: boolean };

export const PHASES: Phase[] = [
  {
    id: "menstruelle",
    label: "Menstruelle",
    jours: "J1 → J5",
    debut: 1,
    fin: 5,
    texte: "Des recettes riches en fer, avec de la vitamine C pour mieux l’absorber. Pendant les règles, le corps perd du fer, et un manque de fer peut entraîner une fatigue physique et des difficultés de concentration.",
    couleur: "#a85a38",
    fond: "#f6e9e2",
  },
  {
    id: "folliculaire",
    label: "Folliculaire",
    jours: "J6 → J13",
    debut: 6,
    fin: 13,
    texte: "Pas de besoin particulier démontré à ce moment du cycle : des recettes variées et équilibrées, avec des protéines et des fibres pour une énergie stable.",
    couleur: "#4f6b57",
    fond: "#e6ece6",
    toutes: true,
  },
  {
    id: "ovulatoire",
    label: "Ovulatoire",
    jours: "J14 → J16",
    debut: 14,
    fin: 16,
    texte: "Pas de besoin particulier démontré à ce moment du cycle : des recettes colorées, riches en fruits et légumes, pour varier les plaisirs.",
    couleur: "#c9744f",
    fond: "#fbeee6",
    toutes: true,
  },
  {
    id: "luteale",
    label: "Lutéale",
    jours: "J17 → J28",
    debut: 17,
    fin: 28,
    texte: "L’appétit augmente souvent un peu avant les règles : des recettes rassasiantes, riches en fibres et en protéines. Le calcium, le zinc et la vitamine B6 sont étudiés pour les symptômes prémenstruels.",
    couleur: "#6b5a7a",
    fond: "#eeeaf1",
  },
];

// Icônes au trait (style Alliée) : goutte, bourgeon, soleil, lune.
export const ICONES_PHASES: Record<string, string> = {
  menstruelle: "M12 3c3.5 4.5 6 7.8 6 11a6 6 0 0 1-12 0c0-3.2 2.5-6.5 6-11z",
  folliculaire: "M12 21v-8M12 13c-4 0-6-3-6-7 4 0 6 3 6 7zM12 13c4 0 6-3 6-7-4 0-6 3-6 7z",
  ovulatoire: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  luteale: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
};

// Phase du jour d'après le début des dernières règles notées dans le journal (null si inconnue ou trop ancienne).
export function phaseDuJour(debutRegles: string | null, dureeCycle = 28): Phase | null {
  if (!debutRegles) return null;
  const jour = Math.floor((Date.now() - new Date(debutRegles + "T12:00:00").getTime()) / 86400000) + 1;
  if (jour < 1 || jour > Math.max(dureeCycle, 28) + 5) return null;
  return PHASES.find((p) => jour >= p.debut && jour <= p.fin) ?? PHASES[3];
}
