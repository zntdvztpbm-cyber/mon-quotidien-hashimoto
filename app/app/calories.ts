// Calories des recettes : valeurs moyennes pour 100 g (ou 100 ml) d'après la table Ciqual de l'ANSES.
// Les ingrédients comptés à l'unité (« Citron ½ ») ont une valeur par unité.
// Les épices, herbes et le sel en petite quantité comptent pour presque rien.

const POUR_100: [RegExp, number][] = [
  [/^Saumon/, 205],
  [/^Thon/, 130],
  [/^(Poisson blanc|Cabillaud|Colin|Merlu)/, 80],
  [/^Sardines?/, 200],
  [/^Blanc de poulet rôti/, 150],
  [/^Pilons de poulet/, 115], // poids avec l'os
  [/^Haricots verts/, 31],
  [/^(Poulet|Dinde)/, 120],
  [/^(Bœuf|Boeuf|Steak)/, 170],
  [/^Jambon/, 115],
  [/^Tofu fumé/, 160],
  [/^Tofu soyeux/, 55],
  [/^Tofu/, 145],
  [/^Œufs?/, 140],
  [/^Patate douce/, 86],
  [/^Pommes? de terre/, 80],
  [/^Épinards/, 28],
  [/^Graines de courge/, 580],
  [/^Graines de chia/, 490],
  [/^Graines de lin/, 530],
  [/^Huile/, 900],
  [/^Flocons de sarrasin/, 345],
  [/^Flocons d'avoine/, 375],
  [/^(Lait végétal|Lait d'amande)/, 24],
  [/^Boisson végétale/, 40],
  [/^Lait sans lactose/, 46],
  [/^Lait entier/, 65],
  [/^Lait de coco/, 190],
  [/^Lait/, 46],
  [/^Banane/, 90],
  [/^Noix(?! de coco)/, 700],
  [/^Amandes?/, 600],
  [/^Poudre d'amande/, 610],
  [/^Kiwi/, 58],
  [/^Framboises/, 50],
  [/^(Fraises|Myrtilles|Fruits rouges)/, 45],
  [/^(Pomme|Poire)/, 55],
  [/^Lentilles corail .*\(sec\)/, 345],
  [/^Lentilles en conserve/, 100],
  [/^Lentilles/, 115],
  [/^Pois chiches en conserve/, 120],
  [/^Pois chiches/, 140],
  [/^Poivron/, 31],
  [/^Carotte/, 36],
  [/^Oignon/, 40],
  [/^Vert de poireau/, 30],
  [/^Gingembre/, 80],
  [/^Courgettes?/, 16],
  [/^Fromage de chèvre/, 300],
  [/^Fromage végétal/, 280],
  [/^Fromage frais/, 250],
  [/^Comté/, 410],
  [/^Parmesan/, 400],
  [/^Levure maltée/, 350],
  [/^Salade/, 15],
  [/^Yaourt de soja/, 50],
  [/^Yaourt de coco/, 110],
  [/^Yaourt/, 58],
  [/^Fromage blanc/, 75],
  [/^Quinoa cuit/, 120],
  [/^Quinoa/, 370],
  [/^Riz de chou-fleur/, 25],
  [/^Chou-fleur/, 25],
  [/^Riz cuit/, 130],
  [/^Riz/, 355],
  [/^Pâtes de riz/, 360],
  [/^Pâtes/, 355],
  [/^Courgettes en spaghettis/, 16],
  [/^Brocoli/, 34],
  [/^Crème de coco/, 330],
  [/^Crème/, 290],
  [/^Beurre/, 745],
  [/^Sirop d'érable/, 260],
  [/^Miel/, 320],
  [/^Sucre/, 400],
  [/^Pain sans gluten/, 260],
  [/^Pain/, 265],
  [/^Farine/, 355],
  [/^Fécule/, 350],
  [/^Margarine/, 720],
  [/^Eau/, 0],
  [/^Châtaignes/, 175],
  [/^Aquafaba/, 20],
  [/^Farine de sorgho/, 360],
  [/^Gomme xanthane/, 0],
  [/^Farine de riz gluant/, 365],
  [/^Farine de millet/, 365],
  [/^Fécule de maïs/, 350],
  [/^Beurre mou ou margarine/, 740],
  [/^Fleur d'oranger/, 0],
  [/^Cassonade/, 390],
  [/^Fécule de tapioca/, 355],
  [/^Eau/, 0],
  [/^Yaourt grec/, 120],
  [/^Yaourt végétal/, 80],
  [/^Maïzena/, 350],
  [/^Mélange de graines/, 560],
  [/^Noisettes/, 650],
  [/^Pâte à tartiner chocolat-noisette/, 595],
  [/^Noix de coco râpée/, 660],
  [/^Graines de sésame/, 575],
  [/^Farine d'avoine/, 375],
  [/^Protéine/, 380],
  [/^Purée de cacahuète/, 600],
  [/^Cacahuètes/, 590],
  [/^Purée de patate douce/, 86],
  [/^Cacao/, 360],
  [/^Pépites de chocolat/, 520],
  [/^Céréales de blé complet/, 360],
  [/^Riz soufflé/, 385],
  [/^Marrons/, 175],
  [/^Sirop de yacon/, 200],
  [/^Courge/, 45],
  [/^Mâche/, 20],
  [/^(Clémentine|Jus de clémentine)/, 47],
  [/^Grenade/, 80],
  [/^Fromage de brebis/, 265],
  [/^Mozzarella/, 250],
  [/^Moutarde/, 150],
  [/^Crème de marrons/, 245],
  [/^Blancs d'œufs/, 48],
  [/^Purée d'amande/, 630],
  [/^Extrait de vanille/, 0],
  [/^Psyllium/, 200],
  [/^Levure sèche/, 325],
  [/^Graines de lin moulues/, 530],
  [/^Chocolat/, 540],
  [/^Dattes/, 280],
];

const PAR_UNITE: [RegExp, number][] = [
  [/œufs?$/, 77],
  [/^Citron vert/, 10],
  [/^Citron/, 20],
];

const FRACTIONS: Record<string, number> = { "½": 0.5, "¼": 0.25, "¾": 0.75 };

// Calories d'une ligne d'ingrédient (« Saumon 120 g » → 246).
export function kcalIngredient(ligne: string): number {
  const qte = ligne.match(/(\d+(?:,\d+)?)\s?(g|ml)\b/);
  if (qte) {
    const g = Number(qte[1].replace(",", "."));
    const v = POUR_100.find(([re]) => re.test(ligne));
    return v ? (v[1] * g) / 100 : 0;
  }
  const u = PAR_UNITE.find(([re]) => re.test(ligne));
  if (!u) return 0;
  const n = ligne.match(/(\d+)|([½¼¾])/);
  const nombre = n ? (n[1] ? Number(n[1]) : FRACTIONS[n[2]]) : 1;
  return u[1] * nombre;
}

export function kcalRecette(ingredients: string[]): number {
  return Math.round(ingredients.reduce((s, i) => s + kcalIngredient(i), 0));
}

// Repas d'une recette d'après sa rubrique. Les préparations « fait maison » (sauces, granola…) ne sont pas recalculées.
export type Repas = "petitDejeuner" | "dejeuner" | "collation" | "diner";
export function repasDeRubrique(rubrique: string): Repas[] | null {
  if (rubrique === "petits-dejeuners") return ["petitDejeuner"];
  if (rubrique === "repas") return ["dejeuner", "diner"];
  if (rubrique === "collations") return ["collation"];
  return null;
}

// Après le calcul des quantités : les œufs s'écrivent à l'unité. Moins d'un œuf → 1 œuf entier,
// et un peu moins de lait (jusqu'à 25 ml) pour garder la même texture.
export function arrondirOeufs(ingredients: string[]): string[] {
  const i = ingredients.findIndex((x) => /^Œufs?\b.*?(\d+(?:,\d+)?) g/.test(x));
  if (i < 0) return ingredients;
  const g = Number(ingredients[i].match(/(\d+(?:,\d+)?) g/)![1].replace(",", "."));
  const n = Math.max(1, Math.round(g / 55));
  const sortie = [...ingredients];
  sortie[i] = n === 1 ? "1 œuf" : `${n} œufs`;
  const enTrop = Math.min(25, Math.round(n * 55 - g));
  if (enTrop >= 10) {
    const j = sortie.findIndex((x) => /^(Lait|Boisson végétale)/.test(x) && / ml/.test(x));
    if (j >= 0) sortie[j] = sortie[j].replace(/(\d+(?:,\d+)?) ml/, (_, v: string) => `${Math.max(0, Math.round((Number(v.replace(",", ".")) - enTrop) / 5) * 5)} ml`);
  }
  return sortie;
}
