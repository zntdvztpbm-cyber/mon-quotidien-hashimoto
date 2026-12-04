// Vérificateur de compatibilité alimentaire — version pilote (cœliaque + FODMAP).
// v = vert (compatible), o = orange (à vérifier / petite quantité), r = rouge (à éviter)
export type Verdict = "v" | "o" | "r";
export type Avis = [Verdict, string];
export type SituationId = "coeliaque" | "sii";

export type Aliment = {
  nom: string;
  categorie: string;
  mots?: string[];
  coeliaque: Avis;
  sii: Avis;
};

export const situations: { id: SituationId; label: string; aide: string }[] = [
  {
    id: "coeliaque",
    label: "Maladie cœliaque (sans gluten)",
    aide: "Vert : naturellement sans gluten. Orange : peut en contenir (vérifie l'étiquette). Rouge : contient du gluten.",
  },
  {
    id: "sii",
    label: "Intestin irritable (pauvre en FODMAP)",
    aide: "Vert : pauvre en FODMAP. Orange : seulement en petite portion. Rouge : riche en FODMAP.",
  },
];

export const categories = [
  "Céréales et féculents",
  "Légumes",
  "Fruits",
  "Légumineuses et soja",
  "Viandes, poissons, œufs",
  "Laitages et alternatives",
  "Noix et graines",
  "Sauces et condiments",
  "Boissons",
  "Sucres et douceurs",
  "Produits transformés",
] as const;

const C = "Céréales et féculents";
const L = "Légumes";
const F = "Fruits";
const G = "Légumineuses et soja";
const V = "Viandes, poissons, œufs";
const D = "Laitages et alternatives";
const N = "Noix et graines";
const S = "Sauces et condiments";
const B = "Boissons";
const U = "Sucres et douceurs";
const P = "Produits transformés";

const nat = "Naturellement sans gluten.";
const nu = "Contient du gluten.";

export const aliments: Aliment[] = [
  // ---------- Céréales et féculents
  { nom: "Pain de blé", categorie: C, mots: ["baguette", "pain blanc", "pain complet"], coeliaque: ["r", nu], sii: ["r", "Riche en fructanes (blé) en portion habituelle."] },
  { nom: "Pâtes de blé", categorie: C, mots: ["spaghetti", "tagliatelles", "coquillettes"], coeliaque: ["r", nu], sii: ["r", "Riche en fructanes en portion habituelle. Préfère les pâtes de riz ou de maïs."] },
  { nom: "Semoule et couscous", categorie: C, coeliaque: ["r", nu], sii: ["r", "Riche en fructanes (blé)."] },
  { nom: "Boulgour", categorie: C, coeliaque: ["r", nu], sii: ["r", "Riche en fructanes (blé)."] },
  { nom: "Épeautre", categorie: C, mots: ["petit épeautre"], coeliaque: ["r", "Contient du gluten, même si ce n'est pas du blé « moderne »."], sii: ["o", "Plus facile à tolérer en petite portion, surtout en pain au levain."] },
  { nom: "Orge et seigle", categorie: C, mots: ["pain de seigle", "orge perlé"], coeliaque: ["r", nu], sii: ["r", "Riches en fructanes."] },
  { nom: "Riz", categorie: C, mots: ["riz blanc", "riz complet", "basmati"], coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Maïs et polenta", categorie: C, mots: ["semoule de maïs"], coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Quinoa", categorie: C, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Sarrasin", categorie: C, mots: ["blé noir", "galette"], coeliaque: ["v", "Malgré son nom, il ne contient pas de blé. Vérifie que la farine n'est pas mélangée à du blé."], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Millet", categorie: C, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Farine de sorgho", categorie: C, mots: ["sorgho", "farine sans gluten"], coeliaque: ["v", "Naturellement sans gluten. Choisis un paquet portant la mention « sans gluten » pour éviter les contaminations."], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Flocons d'avoine", categorie: C, mots: ["avoine", "porridge", "muesli"], coeliaque: ["o", "Souvent contaminée par du gluten. Choisis uniquement une avoine étiquetée sans gluten. Quelques personnes réagissent aussi à l'avoine : parles-en à ton médecin."], sii: ["o", "Petite portion (environ 50 g de flocons)."] },
  { nom: "Pomme de terre", categorie: C, coeliaque: ["v", "Nature. Les frites surgelées ou panées sont à vérifier."], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Patate douce", categorie: C, coeliaque: ["v", nat], sii: ["o", "Petite portion (environ 75 g)."] },
  { nom: "Pâtes sans gluten (riz ou maïs)", categorie: C, coeliaque: ["v", "Choisis celles étiquetées sans gluten."], sii: ["v", "Pauvres en FODMAP si à base de riz ou de maïs."] },
  { nom: "Pain sans gluten", categorie: C, coeliaque: ["v", "Choisis-le étiqueté sans gluten."], sii: ["o", "Regarde la liste : miel, inuline, pomme, farine de soja ou de légumineuses augmentent les FODMAP."] },
  { nom: "Céréales du petit-déjeuner", categorie: C, mots: ["corn flakes", "céréales"], coeliaque: ["r", "Le malt d'orge est très fréquent et contient du gluten. À éviter, sauf les produits portant la mention « sans gluten »."], sii: ["r", "Souvent sucrées avec du sirop de glucose-fructose ou du miel, et parfois riches en blé, en fruits secs ou en inuline."] },

  // ---------- Légumes
  { nom: "Carotte", categorie: L, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Courgette", categorie: L, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP en portion normale (environ 65 g)."] },
  { nom: "Concombre", categorie: L, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Tomate", categorie: L, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Poivron vert", categorie: L, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Poivron rouge", categorie: L, coeliaque: ["v", nat], sii: ["o", "Petite portion (environ 40 g)."] },
  { nom: "Aubergine", categorie: L, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP en portion normale."] },
  { nom: "Épinards", categorie: L, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Salade verte", categorie: L, mots: ["laitue", "roquette", "mâche"], coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Haricots verts", categorie: L, coeliaque: ["v", nat], sii: ["v", "Pauvres en FODMAP (environ 12 haricots)."] },
  { nom: "Brocoli (têtes)", categorie: L, mots: ["brocoli"], coeliaque: ["v", nat], sii: ["v", "Les têtes sont pauvres en FODMAP (environ 75 g). Les tiges en contiennent plus."] },
  { nom: "Chou blanc et chou rouge", categorie: L, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP (environ 75 g)."] },
  { nom: "Chou de Bruxelles", categorie: L, coeliaque: ["v", nat], sii: ["o", "Très petite portion (1 à 2 choux)."] },
  { nom: "Chou-fleur", categorie: L, coeliaque: ["v", nat], sii: ["r", "Riche en polyols (mannitol)."] },
  { nom: "Oignon", categorie: L, mots: ["oignons"], coeliaque: ["v", nat], sii: ["r", "Très riche en fructanes. Remplace par la partie verte de la ciboulette ou du poireau."] },
  { nom: "Ail", categorie: L, coeliaque: ["v", nat], sii: ["r", "Très riche en fructanes. Une huile infusée à l'ail est tolérée."] },
  { nom: "Poireau", categorie: L, coeliaque: ["v", nat], sii: ["r", "Le blanc est riche en fructanes. Le vert est mieux toléré."] },
  { nom: "Échalote", categorie: L, coeliaque: ["v", nat], sii: ["r", "Riche en fructanes."] },
  { nom: "Champignon de Paris", categorie: L, mots: ["champignons"], coeliaque: ["v", nat], sii: ["r", "Riche en polyols (mannitol)."] },
  { nom: "Asperge", categorie: L, coeliaque: ["v", nat], sii: ["r", "Riche en fructanes et en fructose."] },
  { nom: "Artichaut", categorie: L, coeliaque: ["v", nat], sii: ["r", "Riche en fructanes."] },
  { nom: "Betterave", categorie: L, coeliaque: ["v", nat], sii: ["o", "Petite portion (environ 2 tranches)."] },
  { nom: "Maïs doux", categorie: L, coeliaque: ["v", nat], sii: ["o", "Petite portion (environ 75 g)."] },
  { nom: "Petits pois", categorie: L, coeliaque: ["v", nat], sii: ["r", "Riches en fructanes et en galacto-oligosaccharides."] },
  { nom: "Fenouil", categorie: L, coeliaque: ["v", nat], sii: ["o", "Petite portion (environ 75 g)."] },
  { nom: "Céleri", categorie: L, coeliaque: ["v", nat], sii: ["o", "Petite portion (environ une demi-branche)."] },
  { nom: "Radis", categorie: L, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Potiron et butternut", categorie: L, mots: ["courge", "citrouille"], coeliaque: ["v", nat], sii: ["o", "Petite portion (environ 60 g). Certaines courges sont mieux tolérées que d'autres."] },
  { nom: "Choucroute", categorie: L, mots: ["chou fermenté", "sauerkraut"], coeliaque: ["v", "Le chou fermenté nature est sans gluten. La choucroute garnie (saucisses, sauces) est à vérifier."], sii: ["o", "Petite portion seulement (environ 2 cuillères à soupe). Au-delà, elle devient riche en FODMAP."] },
  { nom: "Kimchi", categorie: L, mots: ["chou fermenté coréen", "légume fermenté"], coeliaque: ["o", "La pâte d'assaisonnement contient souvent de la sauce soja (blé) ou de la farine : vérifie l'étiquette."], sii: ["r", "Préparé avec de l'ail, de l'oignon et du chou chinois, tous riches en FODMAP."] },
  { nom: "Avocat", categorie: L, coeliaque: ["v", nat], sii: ["o", "Très petite portion (environ un huitième)."] },

  // ---------- Fruits
  { nom: "Pomme", categorie: F, coeliaque: ["v", nat], sii: ["r", "Riche en fructose et en polyols."] },
  { nom: "Poire", categorie: F, coeliaque: ["v", nat], sii: ["r", "Riche en fructose et en polyols."] },
  { nom: "Mangue", categorie: F, coeliaque: ["v", nat], sii: ["r", "Riche en fructose."] },
  { nom: "Pastèque", categorie: F, coeliaque: ["v", nat], sii: ["r", "Riche en fructose et en polyols."] },
  { nom: "Pêche et nectarine", categorie: F, coeliaque: ["v", nat], sii: ["r", "Riches en polyols."] },
  { nom: "Abricot et prune", categorie: F, mots: ["abricots", "prunes", "pruneaux"], coeliaque: ["v", nat], sii: ["r", "Riches en polyols."] },
  { nom: "Cerise", categorie: F, coeliaque: ["v", nat], sii: ["r", "Riche en fructose et en polyols."] },
  { nom: "Figue", categorie: F, coeliaque: ["v", nat], sii: ["r", "Riche en fructose."] },
  { nom: "Dattes", categorie: F, coeliaque: ["v", nat], sii: ["r", "Riches en fructanes et en polyols."] },
  { nom: "Raisins secs", categorie: F, coeliaque: ["v", nat], sii: ["o", "Très petite portion (environ une cuillère à soupe)."] },
  { nom: "Banane", categorie: F, coeliaque: ["v", nat], sii: ["o", "Une banane encore ferme est mieux tolérée. Très mûre, elle est riche en FODMAP."] },
  { nom: "Orange", categorie: F, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Mandarine et clémentine", categorie: F, coeliaque: ["v", nat], sii: ["v", "Pauvres en FODMAP."] },
  { nom: "Fraise", categorie: F, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Framboise", categorie: F, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP en portion normale (environ 60 g)."] },
  { nom: "Myrtille", categorie: F, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP en petite poignée (environ 40 g)."] },
  { nom: "Raisin", categorie: F, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP en portion modérée."] },
  { nom: "Kiwi", categorie: F, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Ananas", categorie: F, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Melon", categorie: F, mots: ["cantaloup"], coeliaque: ["v", nat], sii: ["v", "Le melon cantaloup est pauvre en FODMAP (environ 115 g)."] },
  { nom: "Citron", categorie: F, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Pamplemousse", categorie: F, coeliaque: ["v", nat], sii: ["o", "Petite portion (environ 80 g)."] },

  // ---------- Légumineuses et soja
  { nom: "Lentilles", categorie: G, mots: ["lentilles vertes", "lentilles corail"], coeliaque: ["v", nat], sii: ["o", "En conserve, égouttées et rincées, en petite portion (environ 45 g)."] },
  { nom: "Pois chiches", categorie: G, coeliaque: ["v", nat], sii: ["o", "En conserve, égouttés et rincés, en petite portion (environ 40 g)."] },
  { nom: "Haricots rouges", categorie: G, mots: ["haricots secs", "haricots noirs"], coeliaque: ["v", nat], sii: ["r", "Riches en galacto-oligosaccharides."] },
  { nom: "Haricots blancs", categorie: G, mots: ["haricots secs", "cannellini", "lingots", "coco", "flageolets"], coeliaque: ["v", nat], sii: ["o", "Seuls les haricots cannellini en conserve, égouttés et rincés, passent en petite portion (environ 75 g). Les autres variétés et les haricots secs sont riches en galacto-oligosaccharides."] },
  { nom: "Haricots blancs à la tomate", categorie: G, mots: ["baked beans", "haricots à la sauce tomate", "haricots en boîte"], coeliaque: ["o", "La sauce est parfois épaissie avec de l'amidon ou de la farine de blé : vérifie l'étiquette."], sii: ["r", "Riches en galacto-oligosaccharides, avec une sauce souvent à l'oignon, à l'ail et au sucre. La portion tolérée est minuscule (environ une cuillère à café)."] },
  { nom: "Fèves", categorie: G, coeliaque: ["v", nat], sii: ["r", "Riches en galacto-oligosaccharides."] },
  { nom: "Tofu ferme", categorie: G, coeliaque: ["v", "Nature. Les tofus marinés sont à vérifier (sauce soja)."], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Lait de soja", categorie: G, coeliaque: ["v", nat], sii: ["r", "Riche en galacto-oligosaccharides s'il est fait à partir de fèves de soja entières."] },
  { nom: "Seitan", categorie: G, coeliaque: ["r", "Fait de gluten pur."], sii: ["r", "Riche en fructanes (blé)."] },

  // ---------- Viandes, poissons, œufs
  { nom: "Viande rouge nature", categorie: V, mots: ["bœuf", "agneau", "mouton", "steak"], coeliaque: ["v", "Nature. Marinades, panures et sauces sont à vérifier."], sii: ["v", "Pauvre en FODMAP. Les marinades à l'ail ou à l'oignon n'en sont pas."] },
  { nom: "Viande blanche nature", categorie: V, mots: ["porc", "veau", "lapin", "côte de porc"], coeliaque: ["v", "Nature. Marinades, panures et sauces sont à vérifier."], sii: ["v", "Pauvre en FODMAP. Les marinades à l'ail ou à l'oignon n'en sont pas."] },
  { nom: "Volaille nature", categorie: V, mots: ["poulet", "dinde", "canard", "pintade"], coeliaque: ["v", "Nature. Marinades, panures et sauces sont à vérifier."], sii: ["v", "Pauvre en FODMAP. Les marinades à l'ail ou à l'oignon n'en sont pas."] },
  { nom: "Poisson blanc nature", categorie: V, mots: ["cabillaud", "colin", "merlu", "sole", "lieu"], coeliaque: ["v", "Nature. Les poissons panés sont à éviter."], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Poisson gras nature", categorie: V, mots: ["saumon", "thon", "sardine", "maquereau", "hareng"], coeliaque: ["v", "Nature ou au naturel. Les poissons panés, marinés ou en sauce sont à vérifier."], sii: ["v", "Pauvre en FODMAP. Les sauces à l'ail ou à l'oignon n'en sont pas."] },
  { nom: "Œufs", categorie: V, mots: ["œuf"], coeliaque: ["v", nat], sii: ["v", "Pauvres en FODMAP."] },
  { nom: "Jambon blanc", categorie: V, mots: ["jambon cuit", "jambon de Paris", "jambon blanc"], coeliaque: ["o", "Des liants ou de l'amidon à base de blé sont parfois ajoutés : vérifie l'étiquette."], sii: ["o", "Vérifie la liste : ail, oignon et sirops sont parfois ajoutés."] },
  { nom: "Jambon de Parme", categorie: V, mots: ["jambon cru", "prosciutto"], coeliaque: ["v", "Porc et sel, sans ajout en général. Vérifie quand même l'étiquette."], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Jambon Serrano", categorie: V, mots: ["jambon sec", "jambon cru", "jambon ibérique", "jambon de Bayonne"], coeliaque: ["v", "Porc et sel, sans ajout en général. Vérifie quand même l'étiquette."], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Saucisson sec", categorie: V, mots: ["charcuterie", "rosette"], coeliaque: ["o", "Des additifs ou liants sont parfois ajoutés : vérifie l'étiquette."], sii: ["o", "L'ail est fréquent : vérifie la liste."] },
  { nom: "Bacon", categorie: V, mots: ["lardons", "poitrine fumée"], coeliaque: ["o", "Des arômes ou liants contenant du gluten sont parfois ajoutés : vérifie l'étiquette."], sii: ["v", "Pauvre en FODMAP, sauf si la liste contient de l'ail, de l'oignon ou un sirop."] },
  { nom: "Bacon végétal", categorie: V, mots: ["bacon vegan", "lardons végétaux", "bacon de soja"], coeliaque: ["o", "Souvent fabriqué avec des protéines de blé ou du seitan : cherche « blé » dans la liste ou choisis-le étiqueté sans gluten."], sii: ["o", "L'ail, l'oignon et les protéines de légumineuses sont fréquents : vérifie la liste."] },
  { nom: "Saucisse type knacki ou Strasbourg", categorie: V, mots: ["knacki", "strasbourg", "saucisse de Francfort", "hot dog"], coeliaque: ["o", "Des liants ou de l'amidon peuvent contenir du gluten : vérifie l'étiquette."], sii: ["o", "Ail, oignon et sirops sont fréquents : vérifie la liste, petite portion."] },
  { nom: "Saucisse de Toulouse", categorie: V, mots: ["saucisse fraîche", "chipolata"], coeliaque: ["o", "Pur porc, sel et poivre dans la version traditionnelle, mais la chapelure ou des liants sont ajoutés dans certaines : vérifie l'étiquette."], sii: ["o", "Pauvre en FODMAP si elle ne contient que du porc, du sel et du poivre. L'ail et l'oignon sont ajoutés dans certaines."] },
  { nom: "Merguez", categorie: V, mots: ["saucisse épicée"], coeliaque: ["o", "De la chapelure ou des liants sont parfois ajoutés : vérifie l'étiquette."], sii: ["r", "L'ail et la harissa sont très fréquents dans les merguez."] },
  { nom: "Surimi", categorie: V, coeliaque: ["o", "L'amidon de blé est fréquent : vérifie l'étiquette."], sii: ["o", "Vérifie la liste (amidon, sirop, sorbitol)."] },
  { nom: "Nuggets et poisson pané", categorie: V, mots: ["pané", "cordon bleu"], coeliaque: ["r", "Panure à base de blé."], sii: ["r", "Panure de blé et assaisonnements riches en FODMAP."] },

  // ---------- Laitages et alternatives
  { nom: "Lait de vache", categorie: D, coeliaque: ["v", nat], sii: ["r", "Riche en lactose."] },
  { nom: "Yaourt nature", categorie: D, coeliaque: ["v", "Nature. Les yaourts aux céréales ou aux morceaux sont à vérifier."], sii: ["r", "Riche en lactose."] },
  { nom: "Lait et yaourt sans lactose", categorie: D, coeliaque: ["v", nat], sii: ["v", "Pauvres en FODMAP."] },
  { nom: "Comté", categorie: D, mots: ["fromage affiné", "fromage à pâte pressée"], coeliaque: ["v", nat], sii: ["v", "Très peu de lactose."] },
  { nom: "Parmesan", categorie: D, mots: ["parmigiano", "grana padano", "fromage râpé"], coeliaque: ["v", "Fromage râpé en sachet : vérifie l'étiquette (anti-agglomérant)."], sii: ["v", "Très peu de lactose."] },
  { nom: "Emmental", categorie: D, mots: ["fromage râpé", "fromage affiné"], coeliaque: ["v", "Fromage râpé en sachet : vérifie l'étiquette (anti-agglomérant)."], sii: ["v", "Très peu de lactose."] },
  { nom: "Gruyère", categorie: D, mots: ["fromage affiné"], coeliaque: ["v", nat], sii: ["v", "Très peu de lactose."] },
  { nom: "Cheddar", categorie: D, mots: ["fromage affiné"], coeliaque: ["v", nat], sii: ["v", "Très peu de lactose."] },
  { nom: "Gouda", categorie: D, mots: ["fromage affiné", "edam"], coeliaque: ["v", nat], sii: ["v", "Très peu de lactose."] },
  { nom: "Cantal et tomme", categorie: D, mots: ["fromage affiné", "saint-nectaire", "tomme de montagne"], coeliaque: ["v", nat], sii: ["v", "Très peu de lactose."] },
  { nom: "Mozzarella", categorie: D, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Brie et camembert", categorie: D, coeliaque: ["v", nat], sii: ["v", "Très peu de lactose."] },
  { nom: "Fromage blanc et ricotta", categorie: D, mots: ["faisselle"], coeliaque: ["v", nat], sii: ["r", "Riches en lactose."] },
  { nom: "Fromage fondu en portions", categorie: D, mots: ["vache qui rit", "kiri", "fromage fondu"], coeliaque: ["o", "Des amidons ou arômes sont parfois ajoutés : vérifie l'étiquette."], sii: ["o", "Vérifie la liste : lait en poudre, sirops. Petite portion."] },
  { nom: "Fromage fondu en tranches", categorie: D, mots: ["tranche de fromage", "fromage burger", "fromage fondu"], coeliaque: ["o", "Des amidons ou arômes sont parfois ajoutés : vérifie l'étiquette."], sii: ["o", "Vérifie la liste : lait en poudre, sirops. Petite portion."] },
  { nom: "Fromage à tartiner nature", categorie: D, mots: ["philadelphia", "saint môret", "cream cheese"], coeliaque: ["o", "Des épaississants sont parfois ajoutés : vérifie l'étiquette."], sii: ["o", "Petite portion (environ 2 cuillères à soupe), car il contient du lactose."] },
  { nom: "Fromage à tartiner ail et fines herbes", categorie: D, mots: ["boursin", "tartare"], coeliaque: ["o", "Vérifie l'étiquette."], sii: ["r", "L'ail et l'oignon sont riches en FODMAP."] },
  { nom: "Fondue savoyarde", categorie: D, mots: ["fondue au fromage", "fromage à fondue"], coeliaque: ["v", "Fromage, vin blanc et fécule de maïs : sans gluten. Si elle est prête à l'emploi, vérifie l'étiquette, et trempe du pain sans gluten."], sii: ["o", "Les fromages affinés sont pauvres en lactose, mais la fondue prête à l'emploi contient souvent de l'ail et du vin : vérifie la liste, petite portion."] },
  { nom: "Beurre", categorie: D, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Crème fraîche", categorie: D, coeliaque: ["v", nat], sii: ["o", "Petite quantité (environ 2 cuillères à soupe)."] },
  { nom: "Lait d'amande", categorie: D, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Lait de riz", categorie: D, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Lait d'avoine", categorie: D, coeliaque: ["o", "Choisis-le étiqueté sans gluten."], sii: ["o", "Petite portion (environ un demi-verre)."] },
  { nom: "Glace", categorie: D, coeliaque: ["o", "Biscuits, cônes ou arômes peuvent contenir du gluten : vérifie l'étiquette."], sii: ["r", "Riche en lactose et souvent en sirops."] },

  // ---------- Noix et graines
  { nom: "Amandes nature", categorie: N, mots: ["amandes"], coeliaque: ["v", "Nature. Les mélanges apéritif sont à vérifier."], sii: ["o", "Petite portion (environ 10 amandes)."] },
  { nom: "Noix nature", categorie: N, mots: ["noix"], coeliaque: ["v", nat], sii: ["v", "Pauvres en FODMAP."] },
  { nom: "Noisettes nature", categorie: N, mots: ["noisettes"], coeliaque: ["v", nat], sii: ["o", "Petite portion (environ 10 noisettes)."] },
  { nom: "Noix du Brésil", categorie: N, coeliaque: ["v", nat], sii: ["v", "Pauvres en FODMAP en portion normale (environ 10 noix)."] },
  { nom: "Noix de pécan", categorie: N, coeliaque: ["v", nat], sii: ["v", "Pauvres en FODMAP en portion normale (environ 10 noix)."] },
  { nom: "Noix de cajou nature", categorie: N, mots: ["noix de cajou"], coeliaque: ["v", nat], sii: ["r", "Riches en galacto-oligosaccharides et en fructanes."] },
  { nom: "Pistaches nature", categorie: N, mots: ["pistaches"], coeliaque: ["v", nat], sii: ["r", "Riches en fructanes et en galacto-oligosaccharides."] },
  { nom: "Cacahuètes nature", categorie: N, mots: ["cacahuètes"], coeliaque: ["v", "Nature. Les cacahuètes grillées assaisonnées sont à vérifier."], sii: ["v", "Pauvres en FODMAP."] },
  { nom: "Oléagineux grillés et salés", categorie: N, mots: ["mélange apéritif", "cacahuètes salées", "amandes grillées", "noix de cajou grillées"], coeliaque: ["o", "Les mélanges apéritif et les enrobages peuvent contenir de la farine de blé ou des arômes : vérifie l'étiquette."], sii: ["o", "Selon l'oléagineux. Les arômes à l'ail ou à l'oignon, le miel et les noix de cajou ou pistaches grillées sont à éviter."] },
  { nom: "Cacahuètes enrobées ou aromatisées", categorie: N, mots: ["cacahuètes enrobées", "cacahuètes japonaises", "cacahuètes paprika"], coeliaque: ["r", "L'enrobage contient souvent de la farine de blé."], sii: ["o", "Les cacahuètes sont pauvres en FODMAP, mais l'enrobage de blé et les arômes à l'ail ou à l'oignon n'en sont pas."] },
  { nom: "Graines de courge", categorie: N, coeliaque: ["v", nat], sii: ["v", "Pauvres en FODMAP."] },
  { nom: "Graines de lin", categorie: N, coeliaque: ["v", nat], sii: ["o", "Petite portion (environ une cuillère à soupe)."] },
  { nom: "Graines de chia", categorie: N, coeliaque: ["v", nat], sii: ["v", "Pauvres en FODMAP en portion normale."] },

  // ---------- Sauces et condiments
  { nom: "Sauce soja", categorie: S, coeliaque: ["r", "Contient du blé. Cherche une sauce soja étiquetée sans gluten."], sii: ["v", "Pauvre en FODMAP en petite quantité."] },
  { nom: "Moutarde", categorie: S, coeliaque: ["o", "Vérifie l'étiquette : certaines contiennent des épaississants ou du gluten."], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Ketchup", categorie: S, coeliaque: ["o", "Vérifie l'étiquette."], sii: ["o", "Petite quantité : ail, oignon et sirops sont fréquents."] },
  { nom: "Mayonnaise", categorie: S, coeliaque: ["o", "Vérifie l'étiquette (épaississants, vinaigre de malt)."], sii: ["v", "Pauvre en FODMAP si sans ail ni oignon."] },
  { nom: "Bouillon cube", categorie: S, mots: ["bouillon", "fond de veau"], coeliaque: ["o", "Souvent à base de blé ou d'orge : vérifie l'étiquette."], sii: ["r", "Contient presque toujours de l'ail ou de l'oignon."] },
  { nom: "Vinaigre balsamique", categorie: S, coeliaque: ["v", nat], sii: ["o", "Petite quantité (environ une cuillère à soupe)."] },
  { nom: "Huile d'olive", categorie: S, mots: ["huile", "huile de colza"], coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Herbes et épices pures", categorie: S, mots: ["basilic", "persil", "curcuma", "paprika"], coeliaque: ["v", "Pures. Les mélanges d'épices sont à vérifier."], sii: ["v", "Pauvres en FODMAP."] },
  { nom: "Mélanges d'épices", categorie: S, coeliaque: ["o", "Des agents anti-agglomérants ou du blé sont parfois ajoutés : vérifie l'étiquette."], sii: ["o", "Ail et oignon en poudre sont fréquents."] },
  { nom: "Sauce tomate du commerce", categorie: S, coeliaque: ["o", "Vérifie l'étiquette (épaississants)."], sii: ["o", "Ail et oignon sont fréquents : vérifie la liste."] },
  { nom: "Houmous", categorie: S, coeliaque: ["v", nat], sii: ["r", "Pois chiches et ail."] },

  // ---------- Boissons
  { nom: "Eau", categorie: B, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Café", categorie: B, coeliaque: ["v", "Nature. Les cafés aromatisés ou instantanés sont à vérifier."], sii: ["v", "Pauvre en FODMAP, mais la caféine peut stimuler l'intestin chez certaines personnes."] },
  { nom: "Thé noir ou vert", categorie: B, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Tisane de camomille", categorie: B, coeliaque: ["v", nat], sii: ["r", "Riche en FODMAP."] },
  { nom: "Tisane de menthe poivrée", categorie: B, mots: ["menthe"], coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Vin", categorie: B, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP en petite quantité (un verre)."] },
  { nom: "Bière", categorie: B, coeliaque: ["r", "Brassée avec de l'orge ou du blé. Il existe des bières étiquetées sans gluten."], sii: ["o", "Petite quantité seulement."] },
  { nom: "Cidre", categorie: B, coeliaque: ["v", nat], sii: ["r", "Riche en fructose et en polyols (pomme)."] },
  { nom: "Jus d'orange", categorie: B, coeliaque: ["v", nat], sii: ["o", "Petit verre (environ 100 ml)."] },
  { nom: "Jus de pomme", categorie: B, coeliaque: ["v", nat], sii: ["r", "Riche en fructose et en polyols."] },
  { nom: "Boissons gazeuses sucrées", categorie: B, mots: ["soda", "cola", "limonade"], coeliaque: ["v", "Naturellement sans gluten en général."], sii: ["r", "Souvent sucrées avec du sirop de glucose-fructose."] },

  // ---------- Sucres et douceurs
  { nom: "Sucre blanc", categorie: U, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Miel", categorie: U, coeliaque: ["v", nat], sii: ["r", "Riche en fructose."] },
  { nom: "Sirop d'agave", categorie: U, coeliaque: ["v", nat], sii: ["r", "Riche en fructose."] },
  { nom: "Sirop d'érable", categorie: U, coeliaque: ["v", nat], sii: ["v", "Pauvre en FODMAP."] },
  { nom: "Confiture", categorie: U, coeliaque: ["v", nat], sii: ["o", "Selon les fruits : fraise ou orange oui, pomme, abricot, mangue non."] },
  { nom: "Chocolat noir", categorie: U, coeliaque: ["o", "Vérifie l'étiquette : certains contiennent des traces de gluten ou des biscuits."], sii: ["o", "Petite portion (environ 30 g)."] },
  { nom: "Chocolat au lait", categorie: U, coeliaque: ["o", "Vérifie l'étiquette."], sii: ["o", "Contient du lactose : très petite portion."] },
  { nom: "Bonbons gélifiés", categorie: U, mots: ["bonbons", "haribo", "bonbons vegan", "bonbons végétariens", "bonbons veggie"], coeliaque: ["o", "Même avec la mention végétarienne ou vegan, qui ne concerne pas le gluten, certains contiennent de l'amidon ou de la farine de blé : cherche « blé » dans la liste d'ingrédients."], sii: ["o", "Sirops de glucose-fructose, jus concentrés et sorbitol sont fréquents : vérifie la liste, petite portion."] },
  { nom: "Réglisse", categorie: U, mots: ["bâton de réglisse", "réglisse"], coeliaque: ["r", "La réglisse contient souvent de la farine de blé."], sii: ["o", "Vérifie la liste : sirops et sorbitol sont fréquents."] },
  { nom: "Bonbons durs et caramels", categorie: U, mots: ["caramel", "sucette", "bonbon menthe"], coeliaque: ["o", "Vérifie l'étiquette : de l'amidon ou du sirop de blé sont parfois ajoutés."], sii: ["o", "Sirops, lait et sorbitol (sans sucre) sont fréquents : vérifie la liste."] },
  { nom: "Édulcorants « sans sucre »", categorie: U, mots: ["sorbitol", "xylitol", "mannitol", "chewing-gum"], coeliaque: ["v", nat], sii: ["r", "Les polyols (sorbitol, mannitol, xylitol, maltitol) sont riches en FODMAP."] },
  { nom: "Gâteaux, biscuits et viennoiseries", categorie: U, mots: ["croissant", "gâteau", "biscuit"], coeliaque: ["r", "Contiennent de la farine de blé, sauf mention sans gluten."], sii: ["r", "Blé, miel ou sirops riches en FODMAP."] },
  { nom: "Crêpes et gaufres", categorie: U, coeliaque: ["r", "Contiennent de la farine de blé."], sii: ["r", "Blé et lait."] },

  // ---------- Produits transformés
  { nom: "Plats préparés", categorie: P, mots: ["plat cuisiné", "surgelé"], coeliaque: ["r", "Épaississants, panures et sauces à base de blé sont très fréquents."], sii: ["r", "Ail et oignon sont très fréquents dans les sauces et assaisonnements."] },
  { nom: "Pizza", categorie: P, coeliaque: ["r", "Pâte au blé."], sii: ["r", "Pâte au blé, fromage et sauce à l'ail ou à l'oignon."] },
  { nom: "Soupes en sachet ou en brique", categorie: P, mots: ["soupe"], coeliaque: ["o", "Épaississants à base de blé possibles : vérifie l'étiquette."], sii: ["o", "Oignon et ail sont fréquents : vérifie la liste."] },
  { nom: "Chips nature", categorie: P, coeliaque: ["v", "Nature uniquement. Les chips aromatisées sont à vérifier."], sii: ["v", "Pauvres en FODMAP (nature, en petite portion)."] },
  { nom: "Chips aromatisées", categorie: P, mots: ["paprika", "barbecue", "oignon", "fromage", "chips saveur"], coeliaque: ["o", "Les arômes et assaisonnements contiennent parfois du blé : vérifie l'étiquette."], sii: ["r", "L'oignon et l'ail en poudre sont très fréquents dans les assaisonnements."] },
  { nom: "Pringles et chips reconstituées", categorie: P, mots: ["pringles", "chips en tube"], coeliaque: ["r", "Elles contiennent de l'amidon de blé : à éviter, sauf mention sans gluten."], sii: ["o", "L'amidon de blé pose moins de souci, mais les saveurs à l'oignon, à la crème ou au fromage sont à éviter. Petite portion."] },
  { nom: "Snacks soufflés, bretzels et biscuits apéritif", categorie: P, mots: ["bretzel", "curly", "monster munch", "tuc", "chips de blé", "cracker"], coeliaque: ["r", "Fabriqués avec de la farine de blé ou de l'orge."], sii: ["r", "À base de blé, souvent assaisonnés à l'oignon ou à l'ail."] },
  { nom: "Frites surgelées", categorie: P, coeliaque: ["o", "Un enrobage à base de blé est parfois ajouté : vérifie l'étiquette."], sii: ["v", "Pauvres en FODMAP."] },
];

export function normaliser(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
