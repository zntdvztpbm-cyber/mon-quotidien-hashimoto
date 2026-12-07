// Où ranger chaque carte de gêne dans « Le savais-tu ? » : liste de cartes existantes, par ordre de préférence.
// La première visible pour la personne (selon ses maladies) reçoit le texte de la gêne en complément.
export const GENES_CARTES: Record<string, string[]> = {
  fatigue: ["f1", "b-f1", "k-f1", "s-f1", "d-f1", "pr-f1", "lu-f1", "mi-f1", "cn-f1", "f2"],
  brouillard: ["p5", "x-l3", "b-f4", "k-p2", "s-f2", "pr-f5", "lu-f3", "mi-f2", "cn-f2", "f6"],
  ballonnements: ["dg-c5", "x-k2", "i2", "s-i2", "mi-i1", "pr-i2", "lu-i2", "d-i1", "i1"],
  barre: ["p2", "d-a1", "a4"],
  articulations: ["pr-f2", "lu-f2", "f5", "b-f3", "s-f4", "t1-f1", "t2-f1", "dg-f4", "mi-f3", "f2"],
  transit: ["b-i1", "sii-c4", "mi-i1", "x-k2", "i6"],
  ventre: ["dg-c3", "i6"],
  poids: ["b-a5", "hypo-2", "s-p1", "pr-p3", "lu-p3", "t2-p1", "p1"],
  glycemie: ["d-a1", "s-a2", "p2"],
  palpitations: ["x-b4", "hypo-5", "b-p1", "f6"],
  froid: ["hypo-2", "k-f1", "x-l1", "f4"],
  cycle: ["s-c3", "hypo-2", "o7"],
  moral: ["p5", "b-p3", "k-p2", "s-f2", "pr-f5", "lu-f3", "mi-f2", "cn-f2", "f6"],
  appetit: ["cn-c4", "cn-f2", "mi-i1", "o4", "a2"],
  sommeil: ["b-f2", "d-f3", "pr-f4", "dg-f3", "f4"],
  dehors: ["k-f3", "o3", "a10"],
};
