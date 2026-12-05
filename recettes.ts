// Recettes (une par bloc) et choix de la recette offerte selon le régime et la maladie.
export type Regime = "sans-lactose" | "sans-gluten" | "vegetarien" | "vegan" | "anti-inflammatoire" | "aucun";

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

// Recettes adaptées au régime et à la maladie choisis (cœliaque : sans gluten seulement ; intestin irritable : sans oignon, ail ni lentilles).
export function recettesPour(regime?: string, maladie?: string): Recette[] {
  return recettes.filter((r) => {
    if (regime && regime !== "aucun" && !r.tags.includes(regime as Regime)) return false;
    if (maladie === "coeliaque" && !r.tags.includes("sans-gluten")) return false;
    if (maladie === "sii" && r.ingredients.some((i) => /oignon|ail |ail$|lentilles/i.test(i))) return false;
    return true;
  });
}
