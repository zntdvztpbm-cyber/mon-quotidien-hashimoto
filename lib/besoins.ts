// Besoins en énergie : métabolisme de base selon Black et al. (1996), multiplié par le niveau d'activité physique (NAP).
// Black : MB (MJ/j) = k × poids(kg)^0,48 × taille(m)^0,50 × âge(ans)^-0,13, avec k = 0,963 (femme) ou 1,083 (homme).

export type Profil = {
  sexe: "femme" | "homme" | null;
  annee_naissance: number | null;
  taille_cm: number | null;
  poids_kg: number | null;
  nap: number | null;
};

// NAP hors sport : l'activité sportive du jour est ajoutée à part.
export const NIVEAUX: { valeur: number; label: string; aide: string }[] = [
  { valeur: 1.4, label: "Très peu active", aide: "Travail assis, peu de marche, la plupart des trajets en voiture ou en transport." },
  { valeur: 1.6, label: "Moyennement active", aide: "Travail assis, mais tu marches ou bouges un peu chaque jour (courses, ménage, escaliers)." },
  { valeur: 1.8, label: "Active", aide: "Tu es souvent debout ou tu marches beaucoup dans ta journée (commerce, service, soins)." },
  { valeur: 2.0, label: "Très active", aide: "Travail physique toute la journée (bâtiment, manutention, agriculture)." },
];

// Dépense des activités : MET (Compendium des activités physiques). Calories ajoutées = (MET - 1) × poids × durée en heures.
export const ACTIVITES: { id: string; label: string; met: number }[] = [
  { id: "marche", label: "Marche tranquille", met: 3.0 },
  { id: "marche-rapide", label: "Marche rapide", met: 4.3 },
  { id: "course", label: "Course à pied", met: 8.0 },
  { id: "velo", label: "Vélo", met: 6.8 },
  { id: "natation", label: "Natation", met: 6.0 },
  { id: "musculation", label: "Musculation", met: 5.0 },
  { id: "fitness", label: "Cours de fitness, cardio", met: 6.5 },
  { id: "yoga", label: "Yoga, pilates, étirements", met: 2.8 },
  { id: "danse", label: "Danse", met: 5.0 },
  { id: "menage", label: "Ménage, jardinage", met: 3.5 },
  { id: "autre", label: "Autre activité", met: 4.0 },
];

// Intensité de la séance : le MET de l'activité est ajusté (fourchettes du Compendium des activités physiques).
export const INTENSITES: { id: string; label: string; facteur: number }[] = [
  { id: "legere", label: "Débutant", facteur: 0.75 },
  { id: "moderee", label: "Intermédiaire", facteur: 1 },
  { id: "intense", label: "Confirmé", facteur: 1.3 },
];

export function age(p: Profil, aujourdhui = new Date()): number | null {
  return p.annee_naissance ? aujourdhui.getFullYear() - p.annee_naissance : null;
}

export function profilComplet(p: Profil | null): p is Profil & { sexe: "femme" | "homme"; annee_naissance: number; taille_cm: number; poids_kg: number; nap: number } {
  return !!p && !!p.sexe && !!p.annee_naissance && !!p.taille_cm && !!p.poids_kg && !!p.nap;
}

export function metabolismeBase(p: Profil): number | null {
  const a = age(p);
  if (!profilComplet(p) || !a || a < 18) return null;
  const k = p.sexe === "homme" ? 1.083 : 0.963;
  const mj = k * Math.pow(p.poids_kg, 0.48) * Math.pow(p.taille_cm / 100, 0.5) * Math.pow(a, -0.13);
  return Math.round((mj * 1000) / 4.184);
}

export function depenseActivite(met: number, minutes: number, poids: number): number {
  return Math.round((met - 1) * poids * (minutes / 60));
}

// Répartition du besoin du jour entre les repas. Sans collation : 25 %, 40 %, 35 %.
export type Repartition = { petitDejeuner: number; dejeuner: number; collation: number; diner: number };
export function repartition(prendCollation: boolean): Repartition {
  return prendCollation
    ? { petitDejeuner: 0.25, dejeuner: 0.35, collation: 0.1, diner: 0.3 }
    : { petitDejeuner: 0.25, dejeuner: 0.4, collation: 0, diner: 0.35 };
}

// Besoins en plus pendant la grossesse (par trimestre) et l'allaitement : EFSA 2013 (doi:10.2903/j.efsa.2013.3005).
export const GROSSESSE_KCAL: Record<number, number> = { 1: 70, 2: 260, 3: 500 };
export const ALLAITEMENT_KCAL = 500;
// Cancer : l'ESPEN estime les besoins à 25 à 30 kcal par kilo et par jour (doi:10.1016/j.clnu.2016.07.015).
export const CANCER_MIN_KCAL_KG = 25;

// Les quantités des recettes sont écrites pour une personne qui a besoin d'environ 2 000 kcal par jour.
export const REFERENCE_RECETTES = 2000;

export function facteurPortion(besoinJour: number): number {
  const f = besoinJour / REFERENCE_RECETTES;
  return Math.min(1.4, Math.max(0.75, Math.round(f * 20) / 20));
}

// Multiplie les quantités en g ou ml d'un ingrédient (« Saumon 120 g » → « Saumon 130 g »).
export function adapter(ingredient: string, facteur: number): string {
  if (facteur === 1) return ingredient;
  return ingredient.replace(/(\d+(?:,\d+)?)\s?(g|ml)\b/g, (_, n: string, u: string) => {
    const v = Number(n.replace(",", ".")) * facteur;
    const arrondi = v >= 20 ? Math.round(v / 5) * 5 : Math.round(v * 2) / 2;
    return String(arrondi).replace(".", ",") + " " + u;
  });
}
