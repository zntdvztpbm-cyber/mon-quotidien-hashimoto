// Recettes (une par bloc) et choix de la recette offerte selon le régime et la maladie.
export type Regime = "sans-lactose" | "sans-gluten" | "sans-fodmap" | "vegetarien" | "vegan" | "paleo" | "anti-inflammatoire" | "aucun";

export type Recette = { titre: string; tags: Regime[]; ingredients: string[]; astuce: string };

export const recettes: Recette[] = [
  {
    titre: "Bowl saumon, patate douce, épinards",
    tags: ["anti-inflammatoire", "sans-gluten", "sans-lactose", "paleo"],
    ingredients: ["Saumon 120 g", "Patate douce 150 g", "Épinards 60 g", "Graines de courge 10 g", "Huile d'olive 10 g", "Curcuma 1 g", "Poivre noir 0,5 g", "Sel 1 g", "Citron ½"],
    astuce: "Le saumon apporte de la vitamine D, et les graines de courge du magnésium : le corps a besoin du magnésium pour transformer la vitamine D en sa forme active, celle qu'il utilise vraiment. La vitamine D se dissout dans le gras, d'où l'huile d'olive. Le poivre noir contient de la pipérine, qui aide le corps à absorber beaucoup mieux la curcumine du curcuma. Le jus de citron apporte de la vitamine C, qui aide à absorber le fer des épinards.",
  },
  {
    titre: "Porridge de sarrasin, banane, noix",
    tags: ["vegan", "vegetarien", "sans-lactose", "sans-gluten", "sans-fodmap"],
    ingredients: ["Flocons de sarrasin 50 g", "Lait végétal au choix 200 ml (amande ou riz si tu évites les FODMAP)", "Banane encore ferme 100 g", "Noix 15 g", "Graines de chia 5 g", "Cannelle 1 g", "Kiwi 80 g à côté"],
    astuce: "Le fer des végétaux (ici le sarrasin) est moins bien absorbé que celui de la viande. La vitamine C du kiwi le transforme en une forme que l'intestin absorbe beaucoup plus facilement : c'est pour ça qu'on les mange au même repas. Évite le thé ou le café juste avant ou après : leurs tanins freinent l'absorption du fer.",
  },
  {
    titre: "Curry de lentilles corail et lait de coco",
    tags: ["vegan", "vegetarien", "sans-lactose", "sans-gluten", "anti-inflammatoire"],
    ingredients: ["Lentilles corail 70 g (sec)", "Lait de coco 100 ml", "Poivron rouge 80 g", "Carotte 60 g", "Oignon 50 g", "Gingembre 5 g", "Curcuma 2 g", "Poivre 0,5 g", "Sel 1,5 g", "Persil frais 5 g"],
    astuce: "Les lentilles sont riches en fer végétal, que le corps absorbe mal seul. La vitamine C du poivron rouge et du persil l'aide à mieux l'absorber. Le poivre noir multiplie l'absorption de la curcumine du curcuma, et le lait de coco, gras, l'aide aussi à passer, car elle se dissout dans les graisses.",
  },
  {
    titre: "Omelette courgette et chèvre, yaourt en dessert",
    tags: ["vegetarien", "sans-gluten"],
    ingredients: ["Œufs 110 g", "Courgette 100 g", "Fromage de chèvre 30 g", "Ciboulette 3 g", "Huile d'olive 5 g", "Sel 1 g", "Poivre 0,5 g", "Salade 50 g", "Yaourt nature 125 g", "Graines de courge 10 g"],
    astuce: "Les œufs apportent de la vitamine D, et les graines de courge du magnésium, qui sert à activer la vitamine D. Cette vitamine D aide ensuite ton intestin à absorber le calcium du yaourt et du fromage : ces trois nutriments travaillent ensemble pour tes os.",
  },
  {
    titre: "Poulet rôti, quinoa, brocoli",
    tags: ["sans-gluten", "sans-lactose"],
    ingredients: ["Poulet 120 g", "Quinoa cuit 150 g", "Brocoli 100 g", "Huile d'olive 10 g", "Ail 3 g", "Persil 5 g", "Paprika 1 g", "Sel 1 g", "Poivre 0,5 g", "Citron ½", "Kiwi 80 g en dessert"],
    astuce: "La viande ne fait pas qu'apporter son propre fer, facile à absorber : elle aide aussi le corps à mieux absorber le fer des végétaux du même repas (quinoa, brocoli, persil). La vitamine C du brocoli, du citron et du kiwi renforce encore cet effet.",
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
