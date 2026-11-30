export type Regime = "sans-lactose" | "sans-gluten" | "vegetarien" | "vegan" | "anti-inflammatoire" | "aucun";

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
    carte: "Tu n'es pas paresseuse. Ton corps dépense beaucoup d'énergie pour lutter silencieusement contre l'inflammation. Cette fatigue n'est pas une simple envie de dormir : elle ne part pas avec une sieste.",
  },
  {
    id: "brouillard",
    label: "Le brouillard mental",
    phrase: "le brouillard mental",
    carte: "Le brouillard mental n'est pas dans ta tête. Ton métabolisme manque de carburant (les hormones) pour fonctionner à plein régime.",
  },
  {
    id: "ballonnements",
    label: "Les ballonnements",
    phrase: "les ballonnements",
    carte: "Ballonnements, crampes, transit perturbé : les troubles digestifs font partie de ce que beaucoup de personnes décrivent au quotidien avec Hashimoto.",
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

export type Recette = { titre: string; tags: Regime[]; ingredients: string[]; astuce: string };

export const recettes: Recette[] = [
  {
    titre: "Bowl saumon, patate douce, épinards",
    tags: ["anti-inflammatoire", "sans-gluten", "sans-lactose"],
    ingredients: ["Saumon 120 g", "Patate douce 150 g", "Épinards 60 g", "Graines de courge 10 g", "Huile d'olive 10 g", "Curcuma 1 g", "Poivre noir 0,5 g", "Sel 1 g", "Citron ½"],
    astuce: "Saumon + graines de courge : vitamine D + magnésium. Le poivre accompagne le curcuma.",
  },
  {
    titre: "Porridge de sarrasin, banane, noix",
    tags: ["vegan", "vegetarien", "sans-lactose", "sans-gluten"],
    ingredients: ["Flocons de sarrasin 50 g", "Lait végétal au choix 200 ml", "Banane 100 g", "Noix 15 g", "Graines de chia 5 g", "Cannelle 1 g", "Kiwi 80 g à côté"],
    astuce: "Sarrasin + kiwi : fer + vitamine C pour mieux absorber le fer.",
  },
  {
    titre: "Curry de lentilles corail et lait de coco",
    tags: ["vegan", "vegetarien", "sans-lactose", "sans-gluten", "anti-inflammatoire"],
    ingredients: ["Lentilles corail 70 g (sec)", "Lait de coco 100 ml", "Poivron rouge 80 g", "Carotte 60 g", "Oignon 50 g", "Gingembre 5 g", "Curcuma 2 g", "Poivre 0,5 g", "Sel 1,5 g", "Persil frais 5 g"],
    astuce: "Lentilles + poivron rouge + persil : fer + vitamine C.",
  },
  {
    titre: "Omelette courgette et chèvre, yaourt en dessert",
    tags: ["vegetarien", "sans-gluten"],
    ingredients: ["Œufs 110 g", "Courgette 100 g", "Fromage de chèvre 30 g", "Ciboulette 3 g", "Huile d'olive 5 g", "Sel 1 g", "Poivre 0,5 g", "Salade 50 g", "Yaourt nature 125 g", "Graines de courge 10 g"],
    astuce: "Œufs + graines de courge : magnésium + vitamine D. Le yaourt apporte du calcium.",
  },
  {
    titre: "Poulet rôti, quinoa, brocoli",
    tags: ["sans-gluten", "sans-lactose"],
    ingredients: ["Poulet 120 g", "Quinoa cuit 150 g", "Brocoli 100 g", "Huile d'olive 10 g", "Ail 3 g", "Persil 5 g", "Paprika 1 g", "Sel 1 g", "Poivre 0,5 g", "Citron ½", "Kiwi 80 g en dessert"],
    astuce: "Poulet + brocoli + kiwi : fer + vitamine C.",
  },
];
