// Banque de recettes (premier lot : recettes sucrées) et remplacements d'ingrédients.
// L'appli compare ce que la personne a sous la main à chaque recette : recettes complètes d'abord,
// puis celles où il manque un ou deux ingrédients, avec ce qui peut les remplacer.

export type Type = "sucre" | "sale";

// « ids » : un des ingrédients suffit (ex. n'importe quel fruit). « option » : facultatif.
export type Element = { ids: string[]; texte: string; option?: boolean };
export type RecetteBanque = {
  id: string;
  titre: string;
  type: Type;
  portions: string;
  elements: Element[];
  etapes: string[];
  remplacements?: Record<string, string[]>; // propres à la recette, prioritaires sur la table générale
};

const FRUITS = ["pomme", "poire", "banane", "fraises", "kiwi", "orange", "clementine", "fruits-rouges", "cerises", "abricots", "mangue", "ananas", "myrtilles"];
const FRUITS_CUISSON = ["pomme", "poire", "abricots", "cerises", "fruits-rouges", "myrtilles", "banane", "mangue"];
const LAIT = ["lait", "lait-vegetal"];

// Remplacements généraux, par ingrédient. Le premier ingrédient cité entre crochets permet de repérer
// si la personne a déjà le remplaçant chez elle.
export const REMPLACEMENTS: Record<string, { si?: string; texte: string }[]> = {
  oeufs: [
    { si: "maizena", texte: "1 cuillère à soupe de fécule (maïzena) + 3 cuillères à soupe d'eau par œuf" },
    { si: "banane", texte: "½ banane bien mûre écrasée par œuf (donne un goût de banane)" },
    { si: "compote", texte: "50 g de compote par œuf" },
    { si: "yaourt", texte: "50 g de yaourt par œuf" },
    { si: "graines-lin", texte: "1 cuillère à soupe de graines de lin moulues + 3 cuillères à soupe d'eau par œuf, laissées gonfler 5 minutes" },
    { si: "pois-chiches", texte: "3 cuillères à soupe de jus de pois chiches (aquafaba) par œuf" },
  ],
  lait: [
    { si: "lait-vegetal", texte: "la même quantité de lait végétal (amande, avoine, soja, riz)" },
    { texte: "la même quantité d'eau, avec 1 cuillère à soupe d'huile pour 250 ml" },
  ],
  "lait-vegetal": [{ si: "lait", texte: "la même quantité de lait" }, { texte: "la même quantité d'eau" }],
  beurre: [
    { si: "huile", texte: "un peu moins d'huile (environ 80 g d'huile pour 100 g de beurre)" },
    { si: "compote", texte: "la même quantité de compote (gâteau plus moelleux et moins gras)" },
  ],
  farine: [
    { si: "maizena", texte: "fécule (maïzena) pour une partie de la farine" },
    { si: "poudre-amande", texte: "poudre d'amande pour la moitié de la farine" },
    { si: "avoine", texte: "flocons d'avoine mixés en poudre" },
    { texte: "farine de riz, de sarrasin ou de maïs (sans gluten)" },
  ],
  sucre: [
    { si: "miel", texte: "un peu moins de miel" },
    { si: "sirop-erable", texte: "un peu moins de sirop d'érable" },
    { si: "banane", texte: "une banane bien mûre écrasée" },
    { si: "compote", texte: "de la compote, et moins de sucre au total" },
    { texte: "rien : beaucoup de desserts restent bons avec moins de sucre" },
  ],
  levure: [{ texte: "½ cuillère à café de bicarbonate + 1 cuillère à soupe de jus de citron ou de vinaigre" }, { texte: "des blancs d'œufs montés en neige" }],
  yaourt: [{ si: "compote", texte: "de la compote" }, { texte: "du fromage blanc ou un yaourt végétal" }],
  pain: [{ texte: "de la brioche ou du pain de mie" }],
  chocolat: [{ si: "cacao", texte: "2 cuillères à soupe de cacao + 1 cuillère à soupe d'huile pour 30 g de chocolat" }],
  cacao: [{ si: "chocolat", texte: "30 g de chocolat fondu" }],
  dattes: [{ si: "miel", texte: "1 cuillère à soupe de miel" }, { si: "sirop-erable", texte: "1 cuillère à soupe de sirop d'érable" }],
  "puree-oleagineux": [{ si: "beurre", texte: "un peu de beurre mou" }, { texte: "rien : ajoute un peu plus de dattes pour que ça colle" }],
  avoine: [{ texte: "des flocons d'un autre céréale (sarrasin, riz, quinoa)" }],
  riz: [{ texte: "du riz rond de préférence, mais un autre riz marche aussi" }],
};

export const BANQUE: RecetteBanque[] = [
  {
    id: "crepes",
    titre: "Crêpes",
    type: "sucre",
    portions: "environ 8 crêpes",
    elements: [
      { ids: ["farine"], texte: "125 g de farine" },
      { ids: ["oeufs"], texte: "2 œufs" },
      { ids: LAIT, texte: "250 ml de lait" },
      { ids: ["sucre"], texte: "1 cuillère à soupe de sucre", option: true },
      { ids: ["beurre", "huile"], texte: "10 g de beurre fondu ou 1 cuillère à soupe d'huile", option: true },
      { ids: ["vanille"], texte: "un peu de vanille", option: true },
    ],
    etapes: [
      "Mets la farine dans un saladier, creuse un puits et ajoute les œufs (ou leur remplaçant) et le sucre.",
      "Verse le lait petit à petit en fouettant, pour éviter les grumeaux. Ajoute le beurre fondu.",
      "Laisse reposer la pâte 30 minutes si tu peux.",
      "Fais cuire chaque crêpe 1 à 2 minutes de chaque côté dans une poêle chaude légèrement graissée.",
    ],
    remplacements: {
      oeufs: [
        "2 cuillères à soupe de fécule (maïzena) et un peu plus de lait : la pâte doit rester fluide",
        "2 cuillères à soupe de graines de lin moulues + 6 cuillères à soupe d'eau",
        "6 cuillères à soupe de jus de pois chiches (aquafaba)",
      ],
    },
  },
  {
    id: "pancakes",
    titre: "Pancakes",
    type: "sucre",
    portions: "environ 8 pancakes",
    elements: [
      { ids: ["farine"], texte: "125 g de farine" },
      { ids: ["oeufs"], texte: "1 œuf" },
      { ids: LAIT, texte: "150 ml de lait" },
      { ids: ["levure"], texte: "1 cuillère à café de levure chimique" },
      { ids: ["sucre"], texte: "1 cuillère à soupe de sucre", option: true },
      { ids: FRUITS, texte: "des fruits pour servir", option: true },
    ],
    etapes: [
      "Mélange la farine, la levure et le sucre.",
      "Ajoute l'œuf puis le lait petit à petit, en fouettant jusqu'à une pâte épaisse et lisse.",
      "Verse une petite louche de pâte dans une poêle chaude légèrement graissée. Retourne quand des bulles apparaissent, environ 2 minutes.",
      "Sers avec des fruits frais.",
    ],
  },
  {
    id: "pancakes-banane",
    titre: "Pancakes banane-œufs",
    type: "sucre",
    portions: "1 personne",
    elements: [
      { ids: ["banane"], texte: "1 banane bien mûre" },
      { ids: ["oeufs"], texte: "2 œufs" },
      { ids: ["cannelle"], texte: "un peu de cannelle", option: true },
      { ids: ["avoine"], texte: "2 cuillères à soupe de flocons d'avoine", option: true },
    ],
    etapes: [
      "Écrase la banane à la fourchette, puis mélange-la avec les œufs (et les flocons d'avoine).",
      "Verse de petites portions dans une poêle chaude légèrement graissée.",
      "Fais cuire 1 à 2 minutes de chaque côté, à feu doux : ces pancakes sont fragiles.",
    ],
  },
  {
    id: "porridge",
    titre: "Porridge aux fruits",
    type: "sucre",
    portions: "1 personne",
    elements: [
      { ids: ["avoine"], texte: "40 g de flocons d'avoine" },
      { ids: LAIT, texte: "200 ml de lait" },
      { ids: FRUITS, texte: "un fruit (banane, pomme, fruits rouges…)" },
      { ids: ["cannelle"], texte: "un peu de cannelle", option: true },
      { ids: ["miel", "sirop-erable"], texte: "1 cuillère à café de miel ou de sirop d'érable", option: true },
      { ids: ["noix", "graines-courge", "graines-lin"], texte: "quelques noix ou graines", option: true },
    ],
    etapes: [
      "Fais chauffer les flocons et le lait à feu doux 4 à 5 minutes, en remuant, jusqu'à ce que ça épaississe.",
      "Ajoute le fruit coupé, la cannelle et les noix ou graines.",
    ],
  },
  {
    id: "gateau-yaourt",
    titre: "Gâteau au yaourt",
    type: "sucre",
    portions: "6 parts (le pot de yaourt sert de mesure)",
    elements: [
      { ids: ["yaourt"], texte: "1 yaourt nature" },
      { ids: ["farine"], texte: "3 pots de farine" },
      { ids: ["oeufs"], texte: "3 œufs" },
      { ids: ["sucre"], texte: "1 pot et demi de sucre" },
      { ids: ["huile"], texte: "½ pot d'huile" },
      { ids: ["levure"], texte: "1 sachet de levure chimique" },
      { ids: ["vanille"], texte: "un peu de vanille", option: true },
    ],
    etapes: [
      "Préchauffe le four à 180 °C.",
      "Mélange le yaourt, les œufs et le sucre, puis l'huile.",
      "Ajoute la farine et la levure, mélange jusqu'à une pâte lisse.",
      "Verse dans un moule graissé et fais cuire 30 à 35 minutes : une lame plantée au centre doit ressortir sèche.",
    ],
  },
  {
    id: "pain-perdu",
    titre: "Pain perdu",
    type: "sucre",
    portions: "2 personnes",
    elements: [
      { ids: ["pain"], texte: "4 tranches de pain rassis" },
      { ids: ["oeufs"], texte: "1 œuf" },
      { ids: LAIT, texte: "150 ml de lait" },
      { ids: ["sucre"], texte: "1 cuillère à soupe de sucre", option: true },
      { ids: ["cannelle"], texte: "un peu de cannelle", option: true },
      { ids: ["beurre", "huile"], texte: "un peu de beurre pour la cuisson", option: true },
    ],
    etapes: [
      "Fouette l'œuf avec le lait, le sucre et la cannelle.",
      "Trempe chaque tranche de pain quelques secondes de chaque côté.",
      "Fais dorer 2 à 3 minutes de chaque côté dans une poêle avec un peu de beurre.",
    ],
  },
  {
    id: "crumble",
    titre: "Crumble aux fruits",
    type: "sucre",
    portions: "4 personnes",
    elements: [
      { ids: FRUITS_CUISSON, texte: "500 g de fruits (pommes, poires, fruits rouges…)" },
      { ids: ["farine", "avoine"], texte: "60 g de farine ou de flocons d'avoine" },
      { ids: ["beurre"], texte: "50 g de beurre" },
      { ids: ["sucre"], texte: "40 g de sucre" },
      { ids: ["cannelle"], texte: "un peu de cannelle", option: true },
      { ids: ["poudre-amande"], texte: "30 g de poudre d'amande", option: true },
    ],
    etapes: [
      "Préchauffe le four à 180 °C.",
      "Coupe les fruits en morceaux et mets-les dans un plat avec la cannelle.",
      "Mélange du bout des doigts la farine (ou les flocons), le sucre et le beurre froid jusqu'à obtenir une pâte sableuse.",
      "Émiette-la sur les fruits et fais cuire 25 à 30 minutes, jusqu'à ce que le dessus soit doré.",
    ],
  },
  {
    id: "compote",
    titre: "Compote maison",
    type: "sucre",
    portions: "4 personnes",
    elements: [
      { ids: ["pomme", "poire", "abricots"], texte: "4 pommes ou poires (ou des abricots)" },
      { ids: ["cannelle", "vanille"], texte: "cannelle ou vanille", option: true },
    ],
    etapes: [
      "Épluche et coupe les fruits en morceaux.",
      "Fais-les cuire à feu doux avec 3 cuillères à soupe d'eau, à couvert, 15 à 20 minutes.",
      "Écrase à la fourchette ou mixe. Pas besoin de sucre : les fruits cuits sont déjà doux.",
    ],
  },
  {
    id: "clafoutis",
    titre: "Clafoutis aux fruits",
    type: "sucre",
    portions: "4 personnes",
    elements: [
      { ids: ["cerises", "poire", "abricots", "fruits-rouges", "pomme"], texte: "400 g de fruits (cerises, poires, abricots…)" },
      { ids: ["oeufs"], texte: "3 œufs" },
      { ids: LAIT, texte: "250 ml de lait" },
      { ids: ["farine"], texte: "60 g de farine" },
      { ids: ["sucre"], texte: "50 g de sucre" },
    ],
    etapes: [
      "Préchauffe le four à 180 °C et dispose les fruits dans un plat graissé.",
      "Fouette les œufs et le sucre, ajoute la farine puis le lait.",
      "Verse sur les fruits et fais cuire 35 à 40 minutes.",
    ],
  },
  {
    id: "riz-au-lait",
    titre: "Riz au lait",
    type: "sucre",
    portions: "4 personnes",
    elements: [
      { ids: ["riz"], texte: "80 g de riz rond" },
      { ids: LAIT, texte: "750 ml de lait" },
      { ids: ["sucre"], texte: "40 g de sucre" },
      { ids: ["vanille", "cannelle"], texte: "vanille ou cannelle", option: true },
    ],
    etapes: [
      "Fais chauffer le lait avec la vanille.",
      "Ajoute le riz et laisse cuire à feu très doux 35 à 40 minutes, en remuant souvent.",
      "Ajoute le sucre en fin de cuisson et laisse refroidir.",
    ],
  },
  {
    id: "salade-fruits",
    titre: "Salade de fruits",
    type: "sucre",
    portions: "2 personnes",
    elements: [
      { ids: FRUITS, texte: "2 ou 3 fruits différents" },
      { ids: ["citron", "citron-vert", "orange"], texte: "un peu de jus de citron ou d'orange", option: true },
      { ids: ["herbes"], texte: "quelques feuilles de menthe", option: true },
    ],
    etapes: ["Coupe les fruits en morceaux.", "Arrose de jus de citron ou d'orange et mélange. Ajoute la menthe ciselée."],
  },
  {
    id: "smoothie",
    titre: "Smoothie",
    type: "sucre",
    portions: "1 personne",
    elements: [
      { ids: FRUITS, texte: "1 banane ou 150 g de fruits" },
      { ids: [...LAIT, "yaourt"], texte: "200 ml de lait ou un yaourt" },
      { ids: ["avoine"], texte: "1 cuillère à soupe de flocons d'avoine", option: true },
    ],
    etapes: ["Mixe tous les ingrédients jusqu'à ce que ce soit bien lisse.", "Bois tout de suite."],
  },
  {
    id: "muffins",
    titre: "Muffins",
    type: "sucre",
    portions: "6 muffins",
    elements: [
      { ids: ["farine"], texte: "150 g de farine" },
      { ids: ["oeufs"], texte: "1 œuf" },
      { ids: LAIT, texte: "100 ml de lait" },
      { ids: ["sucre"], texte: "60 g de sucre" },
      { ids: ["huile", "beurre"], texte: "50 ml d'huile ou 60 g de beurre fondu" },
      { ids: ["levure"], texte: "1 cuillère à café de levure chimique" },
      { ids: ["chocolat", "myrtilles", "fruits-rouges"], texte: "pépites de chocolat ou fruits rouges", option: true },
    ],
    etapes: [
      "Préchauffe le four à 180 °C.",
      "Mélange la farine, le sucre et la levure d'un côté, l'œuf, le lait et l'huile de l'autre.",
      "Réunis les deux sans trop mélanger, ajoute le chocolat ou les fruits.",
      "Remplis des moules aux deux tiers et fais cuire 20 minutes.",
    ],
  },
  {
    id: "mug-cake",
    titre: "Mug cake au chocolat",
    type: "sucre",
    portions: "1 personne",
    elements: [
      { ids: ["farine"], texte: "30 g de farine" },
      { ids: ["cacao", "chocolat"], texte: "1 cuillère à soupe de cacao (ou 20 g de chocolat fondu)" },
      { ids: ["oeufs"], texte: "1 œuf" },
      { ids: LAIT, texte: "3 cuillères à soupe de lait" },
      { ids: ["sucre"], texte: "1 cuillère à soupe de sucre" },
      { ids: ["huile", "beurre"], texte: "1 cuillère à soupe d'huile ou de beurre fondu" },
    ],
    etapes: ["Mélange tout dans une grande tasse.", "Fais cuire 1 minute à 1 minute 30 au micro-ondes : le centre doit rester moelleux."],
  },
  {
    id: "energy-balls",
    titre: "Energy balls",
    type: "sucre",
    portions: "environ 10 boules",
    elements: [
      { ids: ["avoine"], texte: "60 g de flocons d'avoine" },
      { ids: ["dattes"], texte: "6 dattes dénoyautées" },
      { ids: ["puree-oleagineux"], texte: "1 cuillère à soupe de beurre de cacahuète ou de purée d'amande" },
      { ids: ["cacao"], texte: "1 cuillère à soupe de cacao", option: true },
    ],
    etapes: ["Mixe tous les ingrédients jusqu'à obtenir une pâte qui se tient.", "Forme des petites boules et garde-les au frais."],
  },
];

// Ingrédients qui orientent vers le sucré ou le salé (les œufs, la farine et le lait vont dans les deux).
export const SIGNE_SUCRE = new Set(["sucre", "levure", "chocolat", "cacao", "vanille", "cannelle", "miel", "sirop-erable", "compote", "dattes", "avoine", "puree-oleagineux", "poudre-amande", ...FRUITS]);
export const SIGNE_SALE = new Set(["poulet", "boeuf", "porc", "poisson-blanc", "poisson-gras", "crevettes", "thon", "jambon", "tofu", "lentilles", "pois-chiches", "haricots-rouges", "oignon", "ail", "echalote", "concentre", "coulis", "bouillon", "soja", "epices-curry", "paprika", "poivre", "moutarde"]);

export type Correspondance = {
  recette: RecetteBanque;
  manquants: { texte: string; options: string[] }[];
  aRemplacer: { texte: string; raison: string; options: string[] }[];
  presents: number;
};

// « interdits » : ingrédients rouges pour les maladies ou régimes de la personne (id → raison).
export function chercherDansBanque(ids: string[], interdits: Map<string, string>): Correspondance[] {
  const a = new Set(ids);
  const res: Correspondance[] = [];
  for (const r of BANQUE) {
    const essentiels = r.elements.filter((e) => !e.option);
    const manquants: Correspondance["manquants"] = [];
    const aRemplacer: Correspondance["aRemplacer"] = [];
    let presents = 0;
    let impossible = false;
    for (const e of essentiels) {
      const dispo = e.ids.filter((x) => a.has(x) && !interdits.has(x));
      if (dispo.length) {
        presents++;
        continue;
      }
      const cle = e.ids[0];
      const propres = r.remplacements?.[cle];
      const generaux = (REMPLACEMENTS[cle] ?? []).filter((o) => !o.si || !interdits.has(o.si));
      // Remplaçants que la personne a déjà sous la main, en premier.
      const options = propres ?? [...generaux.filter((o) => o.si && a.has(o.si)), ...generaux.filter((o) => !o.si || !a.has(o.si))].map((o) => o.texte);
      const bloque = e.ids.find((x) => a.has(x) && interdits.has(x));
      if (bloque) {
        if (!options.length) impossible = true;
        aRemplacer.push({ texte: e.texte, raison: interdits.get(bloque)!, options });
      } else {
        if (!options.length && e.ids.some((x) => FRUITS.includes(x))) impossible = true;
        manquants.push({ texte: e.texte, options });
      }
    }
    if (impossible) continue;
    // Au moins la moitié des ingrédients de base, et au plus deux manquants.
    if (manquants.length > 2 || presents < Math.ceil(essentiels.length / 2)) continue;
    // Un manquant sans aucun remplaçant connu rend la recette impossible.
    if (manquants.some((m) => m.options.length === 0)) continue;
    res.push({ recette: r, manquants, aRemplacer, presents });
  }
  return res.sort((x, y) => x.manquants.length - y.manquants.length || y.presents - x.presents);
}
