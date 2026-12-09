// Suivi du transit : formes des selles (échelle de Bristol, Lewis et Heaton 1997, doi:10.3109/00365529709011203).
export const FORMES = [
  "Petites boules dures, difficiles à évacuer",
  "En forme de saucisse, grumeleuse",
  "Saucisse avec des craquelures",
  "Lisse et molle, comme un serpent",
  "Morceaux mous aux bords nets",
  "Morceaux floconneux, pâteux",
  "Liquide, sans morceaux",
];

export const DETAILS_TRANSIT = ["Douleur", "Effort", "Urgence", "Sensation incomplète", "Glaires", "Sang"];

// Maladies qui touchent l'intestin : le bouton du journal est alors mis en avant (vert).
export const MALADIES_INTESTIN = ["coeliaque", "sii", "crohn", "rectocolite"];

export type Passage = { id: string; heure: string; forme: number | null; details: string[]; note: string };

export const resumePassage = (p: Pick<Passage, "forme" | "details">) =>
  [p.forme ? `Type ${p.forme}` : "Passage", ...p.details].join(" · ");
