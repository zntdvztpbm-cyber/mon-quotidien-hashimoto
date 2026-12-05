import type { Regime } from "./recettes";

export type { Regime, Recette } from "./recettes";
export { recettes, recettesPour } from "./recettes";

export const maladiesChoix: { id: string; label: string; phrase: string }[] = [
  { id: "hashimoto", label: "Hashimoto", phrase: "tu vis avec Hashimoto" },
  { id: "basedow", label: "Basedow", phrase: "tu vis avec la maladie de Basedow" },
  { id: "coeliaque", label: "Maladie cœliaque", phrase: "tu as une maladie cœliaque" },
  { id: "sii", label: "Intestin irritable", phrase: "tu as un intestin irritable" },
  { id: "crohn", label: "Maladie de Crohn", phrase: "tu vis avec la maladie de Crohn" },
  { id: "rectocolite", label: "Rectocolite hémorragique", phrase: "tu vis avec une rectocolite hémorragique" },
  { id: "sopk", label: "SOPK", phrase: "tu as un SOPK" },
  { id: "diabete1", label: "Diabète de type 1", phrase: "tu as un diabète de type 1" },
  { id: "diabete2", label: "Diabète de type 2", phrase: "tu as un diabète de type 2" },
  { id: "lupus", label: "Lupus", phrase: "tu vis avec un lupus" },
  { id: "polyarthrite", label: "Polyarthrite rhumatoïde", phrase: "tu vis avec une polyarthrite rhumatoïde" },
  { id: "cancer", label: "Cancer", phrase: "tu es touchée par un cancer" },
];

export const regimes: { id: Regime; label: string; phrase: string }[] = [
  { id: "sans-lactose", label: "Sans lactose", phrase: "tu manges sans lactose" },
  { id: "sans-gluten", label: "Sans gluten", phrase: "tu manges sans gluten" },
  { id: "vegetarien", label: "Végétarien", phrase: "tu es végétarienne" },
  { id: "vegan", label: "Vegan", phrase: "tu es vegan" },
  { id: "anti-inflammatoire", label: "Anti-inflammatoire", phrase: "tu suis une alimentation anti-inflammatoire" },
  { id: "aucun", label: "Aucun en particulier", phrase: "tu n'as pas de régime particulier" },
];

export const gGenes = [
  {
    id: "fatigue",
    label: "La fatigue",
    phrase: "la fatigue",
    carte: "Tu n'es pas paresseuse. La fatigue est l'un des symptômes les plus fréquents des maladies chroniques : le corps dépense beaucoup d'énergie pour faire face à la maladie. Cette fatigue n'est pas une simple envie de dormir : elle ne part pas toujours avec une sieste.",
  },
  {
    id: "brouillard",
    label: "Le brouillard mental",
    phrase: "le brouillard mental",
    carte: "Le brouillard mental n'est pas dans ta tête. Beaucoup de personnes avec une maladie chronique le décrivent, et la fatigue, le sommeil et l'alimentation peuvent y jouer un rôle.",
  },
  {
    id: "ballonnements",
    label: "Les ballonnements",
    phrase: "les ballonnements",
    carte: "Ballonnements, crampes, transit perturbé : ces troubles digestifs sont fréquents avec les maladies chroniques. Noter ce que tu manges dans ton journal t'aide à repérer ce qui les déclenche.",
  },
  {
    id: "barre",
    label: "Les coups de barre et envies de sucre",
    phrase: "les coups de barre et les envies de sucre",
    carte: "Commencer le repas par les légumes aide : leurs fibres ralentissent l'absorption des sucres et limitent les pics de glycémie, responsables des coups de barre en journée.",
  },
];

export const besoins = [
  { id: "manger", label: "Savoir quoi manger", phrase: "savoir quoi manger" },
  { id: "comprendre", label: "Comprendre ma maladie", phrase: "comprendre ta maladie" },
  { id: "suivre", label: "Suivre mes journées", phrase: "suivre tes journées pour voir ce qui t'aide" },
];
