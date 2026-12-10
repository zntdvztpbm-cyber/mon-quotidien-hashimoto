// Avis selon les régimes alimentaires enregistrés dans le profil (en plus de l'avis selon la maladie).
// Sans gluten et sans FODMAP reprennent les avis existants ; sans lactose, végétarien, vegan et paléo
// se basent sur la composition des aliments.
import type { Aliment, Verdict } from "./avis";

export type RegimeAvis = { id: string; label: string };
export const REGIMES_AVIS: RegimeAvis[] = [
  { id: "sans-gluten", label: "Sans gluten" },
  { id: "sans-lactose", label: "Sans lactose" },
  { id: "sans-fodmap", label: "Sans FODMAP" },
  { id: "vegetarien", label: "Végétarien" },
  { id: "vegan", label: "Vegan" },
  { id: "paleo", label: "Paléo" },
  { id: "keto", label: "Cétogène" },
];

type Table = Record<string, [Verdict, string]>;

const AFFINE: [Verdict, string] = ["v", "Fromage affiné : il ne reste presque plus de lactose."];
const LACTOSE: Table = {
  "Lait de vache": ["r", "Contient beaucoup de lactose. Prends un lait sans lactose ou une boisson végétale."],
  "Glace": ["r", "Faite avec du lait et de la crème : contient du lactose. Il existe des glaces sans lactose et des sorbets."],
  "Dessert lacté (crème dessert, flan, riz au lait)": ["r", "Fait avec du lait : contient du lactose."],
  "Lait aromatisé et boisson lactée": ["r", "Fait avec du lait : contient du lactose."],
  "Fromage blanc et ricotta": ["r", "Fromage frais : contient encore beaucoup de lactose."],
  "Sauces crème, fromage et béchamel": ["r", "Faites avec du lait ou de la crème : contiennent du lactose."],
  "Yaourt nature": ["o", "Contient du lactose, en partie digéré par ses ferments : souvent mieux toléré que le lait. Il existe des yaourts sans lactose."],
  "Yaourt aux fruits ou sucré": ["o", "Contient du lactose. Il existe des yaourts sans lactose."],
  "Yaourt allégé édulcoré": ["o", "Contient du lactose. Il existe des yaourts sans lactose."],
  "Crème fraîche": ["o", "Contient un peu de lactose. Il existe de la crème sans lactose."],
  "Mozzarella": ["o", "Fromage frais : contient un peu de lactose."],
  "Fromage fondu en portions": ["o", "Souvent additionné de lait en poudre : vérifie l'étiquette."],
  "Fromage fondu en tranches": ["o", "Souvent additionné de lait en poudre : vérifie l'étiquette."],
  "Fromage à tartiner nature": ["o", "Fromage frais : contient du lactose."],
  "Fromage à tartiner ail et fines herbes": ["o", "Fromage frais : contient du lactose."],
  "Fondue savoyarde": ["o", "Fromages affinés pauvres en lactose, mais souvent avec du vin et parfois de la crème : en petite quantité."],
  "Chocolat au lait": ["o", "Contient du lait en poudre, donc du lactose. Le chocolat noir en contient peu ou pas."],
  "Poudre chocolatée et chocolat chaud": ["o", "Contient souvent du lait en poudre, et se prépare avec du lait : choisis un lait sans lactose."],
  "Pâte à tartiner chocolat-noisette": ["o", "Contient du lait écrémé en poudre : vérifie l'étiquette."],
  "Barres chocolatées": ["o", "Contiennent souvent du lait : vérifie l'étiquette."],
  "Chocolats fourrés, bonbons chocolatés et chocolats de fête": ["o", "Contiennent souvent du lait : vérifie l'étiquette."],
  "Gâteaux, biscuits et viennoiseries": ["o", "Souvent faits avec du beurre ou du lait : vérifie l'étiquette."],
  "Pâtisseries industrielles fourrées": ["o", "Contiennent souvent du lait : vérifie l'étiquette."],
  "Crêpes et gaufres": ["o", "Faites avec du lait : choisis-les maison avec un lait sans lactose."],
  "Purée en flocons": ["o", "Contient souvent du lait en poudre : vérifie l'étiquette."],
  "Pizza": ["o", "Le fromage et parfois la crème apportent du lactose."],
  "Quiche, tarte salée et feuilletés": ["o", "Crème, lait et fromage : contiennent du lactose."],
  "Plats préparés": ["o", "Contiennent souvent du lait ou de la crème : vérifie l'étiquette."],
  "Gnocchis, raviolis et pâtes farcies": ["o", "Les farces contiennent souvent du fromage : vérifie l'étiquette."],
  "Barres protéinées": ["o", "Souvent à base de protéines de lait : vérifie l'étiquette."],
  "Guacamole, tzatziki et trempettes": ["o", "Le tzatziki et certaines trempettes sont au yaourt : vérifie l'étiquette."],
  "Pain de mie et pain industriel": ["o", "Contient parfois du lait : vérifie l'étiquette."],
  "Jambon blanc": ["o", "Du lactose est parfois ajouté : vérifie l'étiquette."],
  "Saucisse type knacki ou Strasbourg": ["o", "Du lactose est parfois ajouté : vérifie l'étiquette."],
  "Charcuterie de volaille (dinde, poulet)": ["o", "Du lactose est parfois ajouté : vérifie l'étiquette."],
  "Comté": AFFINE, "Parmesan": AFFINE, "Emmental": AFFINE, "Gruyère": AFFINE, "Cheddar": AFFINE, "Gouda": AFFINE, "Cantal et tomme": AFFINE,
  "Brie et camembert": ["v", "Fromage affiné : très peu de lactose."],
  "Beurre": ["v", "Très peu de lactose."],
  "Lait et yaourt sans lactose": ["v", "Sans lactose."],
};

const VIANDE: [Verdict, string] = ["r", "Viande ou poisson."];
const ANIMAUX_CHAIR = [
  "Viande rouge nature", "Viande blanche nature", "Volaille nature", "Poisson blanc nature", "Poisson gras nature", "Jambon blanc",
  "Jambon de Parme", "Jambon Serrano", "Saucisson sec", "Bacon", "Saucisse type knacki ou Strasbourg", "Saucisse de Toulouse", "Merguez",
  "Surimi", "Nuggets et poisson pané", "Crevettes et fruits de mer", "Pâté et rillettes", "Chorizo, salami et mortadelle",
  "Charcuterie de volaille (dinde, poulet)", "Thon et poisson en conserve",
];
const VEGETARIEN: Table = {
  ...Object.fromEntries(ANIMAUX_CHAIR.map((n) => [n, VIANDE])),
  "Bonbons gélifiés": ["r", "Contiennent souvent de la gélatine animale : il existe des versions sans gélatine."],
  "Burger, sandwich et kebab": ["o", "Souvent avec de la viande : il existe des versions végétariennes."],
  "Bouillon cube": ["o", "Souvent à la viande : choisis un bouillon de légumes."],
  "Plats préparés": ["o", "Contiennent souvent de la viande ou du poisson : vérifie l'étiquette."],
  "Pizza": ["o", "Vérifie la garniture."],
  "Quiche, tarte salée et feuilletés": ["o", "Souvent avec des lardons ou du jambon : vérifie la garniture."],
  "Nems, samossas et beignets salés": ["o", "Souvent à la viande ou aux crevettes : vérifie la garniture."],
  "Soupes en sachet ou en brique": ["o", "Certaines contiennent de la viande : vérifie l'étiquette."],
  "Gnocchis, raviolis et pâtes farcies": ["o", "Certaines farces contiennent de la viande : vérifie l'étiquette."],
  "Meringues, nougats et confiseries de fête": ["o", "Certaines confiseries contiennent de la gélatine : vérifie l'étiquette."],
};

const LAITIER: [Verdict, string] = ["r", "Produit laitier."];
const LAITIERS = [
  "Lait de vache", "Yaourt nature", "Lait et yaourt sans lactose", "Comté", "Parmesan", "Emmental", "Gruyère", "Cheddar", "Gouda",
  "Cantal et tomme", "Mozzarella", "Brie et camembert", "Fromage blanc et ricotta", "Fromage fondu en portions", "Fromage fondu en tranches",
  "Fromage à tartiner nature", "Fromage à tartiner ail et fines herbes", "Fondue savoyarde", "Beurre", "Crème fraîche", "Glace",
  "Yaourt aux fruits ou sucré", "Yaourt allégé édulcoré", "Dessert lacté (crème dessert, flan, riz au lait)", "Lait aromatisé et boisson lactée",
  "Sauces crème, fromage et béchamel",
];
const VEGAN: Table = {
  ...VEGETARIEN,
  ...Object.fromEntries(LAITIERS.map((n) => [n, LAITIER])),
  "Œufs": ["r", "Produit animal."],
  "Miel": ["r", "Produit animal (abeilles) : le sirop d'érable ou d'agave le remplace."],
  "Mayonnaise": ["r", "Faite avec du jaune d'œuf : il existe des mayonnaises vegan."],
  "Chocolat au lait": ["r", "Contient du lait : le chocolat noir est souvent vegan, vérifie l'étiquette."],
  "Meringues, nougats et confiseries de fête": ["r", "Blancs d'œufs, miel ou gélatine : rarement vegan."],
  "Gâteaux, biscuits et viennoiseries": ["o", "Souvent avec du beurre, du lait ou des œufs : vérifie l'étiquette."],
  "Pâtisseries industrielles fourrées": ["o", "Souvent avec du lait ou des œufs : vérifie l'étiquette."],
  "Crêpes et gaufres": ["o", "Faites avec du lait et des œufs : il existe des recettes vegan."],
  "Barres chocolatées": ["o", "Contiennent souvent du lait : vérifie l'étiquette."],
  "Chocolats fourrés, bonbons chocolatés et chocolats de fête": ["o", "Contiennent souvent du lait : vérifie l'étiquette."],
  "Pâte à tartiner chocolat-noisette": ["o", "Contient souvent du lait : il existe des versions vegan."],
  "Poudre chocolatée et chocolat chaud": ["o", "Contient souvent du lait en poudre : vérifie l'étiquette."],
  "Pesto et tapenade": ["o", "Le pesto contient souvent du parmesan : vérifie l'étiquette."],
  "Guacamole, tzatziki et trempettes": ["o", "Le tzatziki est au yaourt : le guacamole et le houmous sont vegan."],
  "Pâte feuilletée, brisée ou à pizza": ["o", "Souvent au beurre : il existe des pâtes à l'huile végétale."],
  "Purée en flocons": ["o", "Contient souvent du lait en poudre : vérifie l'étiquette."],
  "Barres protéinées": ["o", "Souvent à base de protéines de lait : vérifie l'étiquette."],
  "Muesli et granola": ["o", "Contient parfois du miel : vérifie l'étiquette."],
  "Barres de céréales": ["o", "Contiennent souvent du miel ou du lait : vérifie l'étiquette."],
  "Pain de mie et pain industriel": ["o", "Contient parfois du lait ou du beurre : vérifie l'étiquette."],
  "Wraps, naans et pains pita": ["o", "Les naans sont souvent au yaourt : vérifie l'étiquette."],
  "Steak végétal et substituts de viande": ["o", "Certains contiennent de l'œuf ou du lait : vérifie l'étiquette."],
  "Margarine": ["o", "Certaines contiennent du petit-lait : vérifie l'étiquette."],
};

// Paléo : ni céréales, ni légumineuses, ni produits laitiers, ni sucres et produits transformés.
function paleo(a: Aliment): [Verdict, string] | null {
  const ok = new Set(["Patate douce", "Lait d'amande", "Miel", "Sirop d'érable", "Compote sans sucre ajouté", "Œufs", "Huile d'olive", "Herbes et épices pures", "Avocat"]);
  if (ok.has(a.nom)) return null;
  if (a.nom === "Pomme de terre") return ["o", "Souvent évitée dans le paléo strict, acceptée dans les versions plus souples."];
  if (a.categorie === "Céréales et féculents") return ["r", "Céréale : exclue du paléo."];
  if (a.categorie === "Légumineuses et soja") return ["r", "Légumineuse : exclue du paléo."];
  if (a.categorie === "Laitages et alternatives") return ["r", "Exclu du paléo."];
  if (a.categorie === "Sucres et douceurs") return ["r", "Sucre ou produit sucré : exclu du paléo."];
  if (a.categorie === "Produits transformés") return ["r", "Produit transformé : exclu du paléo."];
  return null;
}

// Cétogène (keto) : très peu de glucides. Féculents, légumineuses, sucres et la plupart des fruits sont exclus.
function keto(a: Aliment): [Verdict, string] | null {
  const n = a.nom;
  if (["Avocat", "Citron", "Tofu ferme", "Lait d'amande", "Édulcorants « sans sucre »", "Chocolat noir", "Herbes et épices pures"].includes(n)) return null;
  if (["Fraise", "Framboise", "Myrtille"].includes(n)) return ["o", "Fruit rouge pauvre en sucres : en petite portion, il reste compatible."];
  if (["Pomme de terre", "Patate douce", "Maïs doux", "Petits pois", "Betterave", "Potiron et butternut"].includes(n)) return ["r", "Riche en glucides : exclu du cétogène."];
  if (["Carotte", "Oignon", "Échalote", "Poireau"].includes(n)) return ["o", "Contient un peu plus de glucides que les autres légumes : en petite quantité."];
  if (["Lait de vache", "Yaourt nature", "Lait et yaourt sans lactose", "Lait de riz", "Lait d'avoine", "Lait de soja", "Fromage blanc et ricotta"].includes(n)) return ["o", "Contient des glucides (lactose ou céréales) : en petite quantité, ou choisis un fromage affiné."];
  if (["Glace", "Ketchup", "Sauce tomate du commerce", "Vinaigre balsamique", "Houmous", "Cacahuètes enrobées ou aromatisées", "Noix de cajou nature"].includes(n)) return ["r", "Trop de glucides pour le cétogène."];
  if (["Vin", "Bière", "Cidre", "Jus d'orange", "Jus de pomme", "Boissons gazeuses sucrées"].includes(n)) return ["r", "Contient des sucres ou de l'alcool : exclu du cétogène."];
  if (a.categorie === "Céréales et féculents") return ["r", "Féculent : exclu du cétogène."];
  if (a.categorie === "Légumineuses et soja") return ["r", "Légumineuse riche en glucides : exclue du cétogène."];
  if (a.categorie === "Fruits") return ["r", "Fruit riche en sucres : exclu du cétogène."];
  if (a.categorie === "Sucres et douceurs") return ["r", "Sucre ou produit sucré : exclu du cétogène."];
  if (a.categorie === "Produits transformés") return ["o", "Souvent riche en glucides cachés : vérifie la ligne « glucides » de l'étiquette."];
  if (["Nuggets et poisson pané", "Surimi", "Saucisse type knacki ou Strasbourg"].includes(n)) return ["o", "Contient de la panure, de l'amidon ou du sucre : vérifie l'étiquette."];
  return null;
}

// Avis de chaque régime coché pour un aliment (seulement ceux qui ont quelque chose à dire).
export function avisRegimes(a: Aliment, regimes: string[]): { label: string; v: Verdict; note: string }[] {
  const sortie: { label: string; v: Verdict; note: string }[] = [];
  for (const r of REGIMES_AVIS) {
    if (!regimes.includes(r.id)) continue;
    let avis: [Verdict, string] | null | undefined = null;
    if (r.id === "sans-gluten") avis = a.coeliaque;
    else if (r.id === "sans-fodmap") avis = a.sii;
    else if (r.id === "sans-lactose") avis = LACTOSE[a.nom];
    else if (r.id === "vegetarien") avis = VEGETARIEN[a.nom];
    else if (r.id === "vegan") avis = VEGAN[a.nom];
    else if (r.id === "paleo") avis = paleo(a);
    else if (r.id === "keto") avis = keto(a);
    if (avis) sortie.push({ label: r.label, v: avis[0], note: avis[1] });
  }
  return sortie;
}

// ——— Produits scannés : avis selon les régimes, d'après la liste d'ingrédients, les allergènes et les labels. ———
import { norm, type Produit, type Resultat, type Ligne } from "./analyse-motifs";

const LAITS_VEGETAUX = /lait (de |d )?(coco|amande|avoine|riz|soja|noisette|cajou)|beurre de (cacao|cacahuete|karite|amande)|creme de (coco|riz|soja|marron)/g;
const LAITIERS_MOTS = /\b(lait|lactose|lactoserum|petit lait|babeurre|creme|beurre|fromage|yaourt|yoghourt|caseine|caseinate|proteines? de lait|matiere grasse laitiere|ghee|mascarpone|ricotta|mozzarella)\b/;
const VIANDES_MOTS = /\b(viande|boeuf|veau|porc|poulet|dinde|canard|agneau|mouton|jambon|lardons?|bacon|saucisse|chorizo|poisson|thon|saumon|cabillaud|anchois|crevettes?|crustaces?|mollusques?|gelatine|graisse animale|saindoux|suif|bouillon de (boeuf|volaille|poulet|veau))\b/;
const ANIMAUX_MOTS = /\b(oeufs?|jaune d oeuf|blanc d oeuf|miel|cire d abeille|gelee royale|lysozyme|carmin|cochenille|e120|shellac|lanoline)\b/;

export function avisRegimesProduit(p: Produit, regimes: string[]): { label: string; r: Resultat }[] {
  const t = norm(p.ingredients).replace(LAITS_VEGETAUX, " ");
  const connu = p.ingredients.trim().length > 0;
  const lab = p.labels.map((l) => l.toLowerCase());
  const all = p.allergenes.map((a) => a.toLowerCase());
  const lait = LAITIERS_MOTS.test(t) || all.includes("en:milk");
  const sortie: { label: string; r: Resultat }[] = [];
  const inconnu: Resultat = { verdict: "?", lignes: [{ v: "o", texte: "Liste d'ingrédients absente : vérifie l'étiquette." }] };

  if (regimes.includes("sans-lactose")) {
    if (lab.some((l) => /lactose-free|sans-lactose|no-lactose/.test(l))) sortie.push({ label: "Sans lactose", r: { verdict: "v", lignes: [{ v: "v", texte: "Étiqueté sans lactose." }] } });
    else if (!connu && !all.length) sortie.push({ label: "Sans lactose", r: inconnu });
    else if (/\b(lait|lactose|lactoserum|petit lait|babeurre|fromage frais|yaourt|creme)\b/.test(t)) sortie.push({ label: "Sans lactose", r: { verdict: "r", lignes: [{ v: "r", texte: "Contient du lait ou de la crème, donc du lactose." }] } });
    else if (lait) sortie.push({ label: "Sans lactose", r: { verdict: "o", lignes: [{ v: "o", texte: "Contient un produit laitier (beurre, fromage…) : souvent peu de lactose, vérifie ta tolérance." }] } });
    else sortie.push({ label: "Sans lactose", r: { verdict: "v", lignes: [{ v: "v", texte: "Pas de produit laitier dans la liste." }] } });
  }
  const animal = VIANDES_MOTS.test(t);
  if (regimes.includes("vegetarien")) {
    if (lab.some((l) => /vegetarian|vegan/.test(l) && !/non-/.test(l))) sortie.push({ label: "Végétarien", r: { verdict: "v", lignes: [{ v: "v", texte: "Étiqueté végétarien." }] } });
    else if (!connu) sortie.push({ label: "Végétarien", r: inconnu });
    else if (animal) sortie.push({ label: "Végétarien", r: { verdict: "r", lignes: [{ v: "r", texte: "Contient de la viande, du poisson ou de la gélatine." }] } });
    else sortie.push({ label: "Végétarien", r: { verdict: "v", lignes: [{ v: "v", texte: "Pas de viande ni de poisson dans la liste." }] } });
  }
  if (regimes.includes("vegan")) {
    if (lab.some((l) => /(^|:)vegan/.test(l) && !/non-vegan/.test(l))) sortie.push({ label: "Vegan", r: { verdict: "v", lignes: [{ v: "v", texte: "Étiqueté vegan." }] } });
    else if (!connu) sortie.push({ label: "Vegan", r: inconnu });
    else if (animal || lait || ANIMAUX_MOTS.test(t) || all.includes("en:eggs")) sortie.push({ label: "Vegan", r: { verdict: "r", lignes: [{ v: "r", texte: "Contient un ingrédient d'origine animale (lait, œuf, miel, viande…)." }] } });
    else sortie.push({ label: "Vegan", r: { verdict: "v", lignes: [{ v: "v", texte: "Pas d'ingrédient d'origine animale dans la liste." }] } });
  }
  if (regimes.includes("paleo")) {
    // Même logique que pour les aliments simples : céréales, légumineuses, laitages, sucres ajoutés et produits transformés sont exclus.
    if (lab.some((l) => /paleo/.test(l))) sortie.push({ label: "Paléo", r: { verdict: "v", lignes: [{ v: "v", texte: "Étiqueté paléo." }] } });
    else if (!connu) sortie.push({ label: "Paléo", r: inconnu });
    else {
      const lignes: Ligne[] = [];
      if (/\b(ble|farine|froment|seigle|orge|avoine|epeautre|mais|riz|millet|sarrasin|quinoa|gluten|semoule|amidon|malt|son de)\b/.test(t)) lignes.push({ v: "r", texte: "Contient une céréale (blé, riz, maïs, avoine…) : exclue du paléo." });
      if (/\b(soja|haricots?|lentilles?|pois chiches?|pois|feves?|arachides?|cacahuetes?|lupin)\b/.test(t) || all.includes("en:soybeans") || all.includes("en:peanuts")) lignes.push({ v: "r", texte: "Contient une légumineuse (soja, arachide, pois…) : exclue du paléo." });
      if (lait) lignes.push({ v: "r", texte: "Contient un produit laitier : exclu du paléo." });
      if (/\b(sucre|sucres|sirop|glucose|dextrose|fructose|saccharose|maltodextrine|sucre inverti)\b/.test(t)) lignes.push({ v: "r", texte: "Contient du sucre ajouté : exclu du paléo." });
      if (p.nova === 4) lignes.push({ v: "r", texte: "Produit ultra-transformé : exclu du paléo." });
      else if (p.additifs.length) lignes.push({ v: "o", texte: "Contient des additifs : à limiter dans le paléo." });
      if (/\bhuiles? (de |d )?(colza|tournesol|soja|palme|mais|vegetales?)\b/.test(t)) lignes.push({ v: "o", texte: "Contient une huile raffinée (colza, tournesol, palme…) : souvent évitée dans le paléo." });
      const verdict: Verdict = lignes.some((l) => l.v === "r") ? "r" : lignes.length ? "o" : "v";
      sortie.push({ label: "Paléo", r: { verdict, lignes: lignes.length ? lignes : [{ v: "v", texte: "Pas de céréale, de légumineuse, de laitage ni de sucre ajouté dans la liste." }] } });
    }
  }
  if (regimes.includes("keto")) {
    // Cétogène : d'après les glucides pour 100 g quand on les connaît, sinon d'après la liste d'ingrédients.
    const g = p.glucides ?? null;
    if (lab.some((l) => /keto|cetogen/.test(l))) sortie.push({ label: "Cétogène", r: { verdict: "v", lignes: [{ v: "v", texte: "Étiqueté cétogène." }] } });
    else if (g !== null) {
      const t2 = String(Math.round(g * 10) / 10).replace(".", ",");
      const verdict: Verdict = g <= 5 ? "v" : g <= 10 ? "o" : "r";
      const texte = g <= 5 ? `${t2} g de glucides pour 100 g : compatible avec le cétogène.` : g <= 10 ? `${t2} g de glucides pour 100 g : en petite quantité seulement.` : `${t2} g de glucides pour 100 g : trop pour le cétogène.`;
      sortie.push({ label: "Cétogène", r: { verdict, lignes: [{ v: verdict, texte }] } });
    } else if (!connu) sortie.push({ label: "Cétogène", r: inconnu });
    else if (/\b(sucre|sucres|sirop|glucose|dextrose|fructose|saccharose|maltodextrine|farine|ble|riz|mais|avoine|amidon|pomme de terre|semoule)\b/.test(t)) sortie.push({ label: "Cétogène", r: { verdict: "r", lignes: [{ v: "r", texte: "Contient du sucre, une céréale ou un amidon : trop de glucides pour le cétogène." }] } });
    else sortie.push({ label: "Cétogène", r: { verdict: "o", lignes: [{ v: "o", texte: "Pas de sucre ni de céréale dans la liste, mais vérifie la ligne « glucides » de l'étiquette." }] } });
  }

  return sortie;
}
