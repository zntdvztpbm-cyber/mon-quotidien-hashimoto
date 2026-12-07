// Recettes (une par bloc) et choix de la recette offerte selon le régime et la maladie.
export type Regime = "sans-lactose" | "sans-gluten" | "sans-fodmap" | "vegetarien" | "vegan" | "paleo" | "anti-inflammatoire" | "aucun";

// rubrique / sous : où la recette est rangée (voir app/recettes/rubriques.ts).
// phases : phases du cycle où la recette est mise en avant (menstruelle : fer + vitamine C ; lutéale : calcium, zinc, vitamine B6).
export type Recette = { titre: string; rubrique: string; sous: string; detail?: string; phases?: string[]; tags: Regime[]; ingredients: string[]; astuce: string };

export const recettes: Recette[] = [
  {
    titre: "Bowl saumon, patate douce, épinards",
    phases: ["menstruelle", "luteale"],
    rubrique: "repas",
    sous: "cuisine-du-monde",
    detail: "americaine",
    tags: ["anti-inflammatoire", "sans-gluten", "sans-lactose", "paleo"],
    ingredients: ["Saumon 120 g", "Patate douce 150 g", "Épinards 60 g", "Graines de courge 10 g", "Huile d'olive 10 g", "Curcuma 1 g", "Poivre noir 0,5 g", "Sel 1 g", "Citron ½"],
    astuce: "Le saumon apporte des oméga-3, bons pour le cœur, et de la vitamine D, utile aux os et aux défenses ; l'huile d'olive aide à l'absorber. Le fer des épinards et le magnésium des graines de courge aident à réduire la fatigue, et le citron fait mieux absorber le fer. Le curcuma contient de la curcumine, étudiée pour ses effets anti-inflammatoires, et le poivre la rend bien mieux assimilée.",
  },
  {
    titre: "Porridge de sarrasin, banane, noix",
    phases: ["menstruelle"],
    rubrique: "petits-dejeuners",
    sous: "sucres",
    tags: ["vegan", "vegetarien", "sans-lactose", "sans-gluten", "sans-fodmap"],
    ingredients: ["Flocons de sarrasin 50 g", "Lait végétal au choix 200 ml (amande ou riz si tu évites les FODMAP)", "Banane encore ferme 100 g", "Noix 15 g", "Graines de chia 5 g", "Cannelle 1 g", "Kiwi 80 g à côté"],
    astuce: "Le sarrasin apporte du fer végétal, utile contre la fatigue, et la vitamine C du kiwi aide ton corps à bien l'absorber. Garde le thé ou le café à distance du repas : ils freinent l'absorption du fer.",
  },
  {
    titre: "Curry de lentilles corail et lait de coco",
    phases: ["menstruelle"],
    rubrique: "repas",
    sous: "cuisine-du-monde",
    detail: "asiatique",
    tags: ["vegan", "vegetarien", "sans-lactose", "sans-gluten", "anti-inflammatoire"],
    ingredients: ["Lentilles corail 70 g (sec)", "Lait de coco 100 ml", "Poivron rouge 80 g", "Carotte 60 g", "Oignon 50 g", "Gingembre 5 g", "Curcuma 2 g", "Poivre 0,5 g", "Sel 1,5 g", "Persil frais 5 g"],
    astuce: "Les lentilles apportent du fer végétal, utile contre la fatigue, et la vitamine C du poivron et du persil aide à l'absorber. Le curcuma contient de la curcumine, étudiée pour ses effets anti-inflammatoires : le poivre et le lait de coco la rendent bien mieux assimilée.",
  },
  {
    titre: "Omelette courgette et chèvre, yaourt en dessert",
    phases: ["luteale"],
    rubrique: "petits-dejeuners",
    sous: "sales",
    tags: ["vegetarien", "sans-gluten"],
    ingredients: ["Œufs 110 g", "Courgette 100 g", "Fromage de chèvre 30 g", "Ciboulette 3 g", "Huile d'olive 5 g", "Sel 1 g", "Poivre 0,5 g", "Salade 50 g", "Yaourt nature 125 g", "Graines de courge 10 g"],
    astuce: "Les œufs apportent de la vitamine D, et les graines de courge du magnésium, qui l'active. Ensemble, ils aident ton corps à absorber le calcium du yaourt et du fromage, pour des os solides.",
  },
  {
    titre: "Poulet rôti, quinoa, brocoli",
    phases: ["menstruelle"],
    rubrique: "repas",
    sous: "de-saison",
    detail: "hiver",
    tags: ["sans-gluten", "sans-lactose"],
    ingredients: ["Poulet 120 g", "Quinoa cuit 150 g", "Brocoli 100 g", "Huile d'olive 10 g", "Ail 3 g", "Persil 5 g", "Paprika 1 g", "Sel 1 g", "Poivre 0,5 g", "Citron ½", "Kiwi 80 g en dessert"],
    astuce: "Le fer de la viande s'absorbe facilement, et il aide aussi le corps à mieux absorber celui du quinoa, du brocoli et du persil. La vitamine C du brocoli, du citron et du kiwi renforce cet effet, utile contre la fatigue.",
  },
];

// Recettes compatibles avec TOUS les régimes cochés et la maladie choisie
// (cœliaque : sans gluten seulement ; intestin irritable : sans oignon, ail ni lentilles).
export function recettesPour(regimes?: string | string[], maladie?: string | string[]): Recette[] {
  const maladies = Array.isArray(maladie) ? maladie : maladie ? [maladie] : [];
  const liste = (Array.isArray(regimes) ? regimes : regimes ? regimes.split(",") : []).filter((r) => r && r !== "aucun");
  return recettes.filter((r) => {
    if (liste.some((x) => !r.tags.includes(x as Regime))) return false;
    if (maladies.includes("coeliaque") && !r.tags.includes("sans-gluten")) return false;
    if ((maladies.includes("sii") || liste.includes("sans-fodmap")) && r.ingredients.some((i) => /oignon|ail |ail$|lentilles/i.test(i))) return false;
    return true;
  });
}
