// Quand la liste d'ingrédients manque : avis d'après le type de produit (pâtes, cacahuètes caramélisées…).
import { aliments, type SituationId } from "./avis";
import { norm, type Resultat, type Verdict } from "./analyse-motifs";
import { famillesScan } from "./familles";

const PATES =
  "pates|pasta|spaghetti|linguine|tagliatelle|fettuccine|penne|fusilli|farfalle|macaroni|coquillette|torsade|lasagne|vermicelle|capellini|cheveux d ange|risone|risoni|orzo|nouille|noodle|rigatoni|bucatini|conchiglie|cannelloni|tortiglioni";
const FRUITS_SECS = "noix|amande|noisette|pistache|cajou|pecan|macadamia|melange apero|fruits secs";
const SUCRE_SALE = "caramel|enrobe|grille|sale|aromatise|apero|chocolat|croustill|chouchous|miel";

// [mots du nom du produit, mots obligatoires en plus, aliment de la liste, mots qui annulent]
const TYPES: [string, string | null, string, string | null][] = [
  ["lasagne|hachis parmentier|cassoulet|choucroute garnie|blanquette|bourguignon|chili con carne|paella|tartiflette|gratin|brandade|moussaka|tajine|plat cuisine|plat prepare|poelee|parmentier|dauphinois", null, "Plats préparés", null],
  ["sauce tomate|coulis de tomate|sauce napolitaine|sauce arrabiata|sauce bolognaise|bolognaise", null, "Sauce tomate du commerce", null],
  ["ketchup", null, "Ketchup", null],
  ["mayonnaise|mayo", null, "Mayonnaise", null],
  ["moutarde", null, "Moutarde", null],
  ["houmous|hummus", null, "Houmous", null],
  ["bouillon|fond de (veau|volaille|boeuf)", null, "Bouillon cube", null],
  ["sauce soja", null, "Sauce soja", null],
  ["bretzel|biscuits? aperitif|souffle|curly|monaco|tuc|bugles|apericube", null, "Snacks soufflés, bretzels et biscuits apéritif", null],
  ["cafe|nespresso|expresso|espresso|cafe moulu|cafe soluble|cafe en grains", null, "Café", null],
  ["the|earl grey|darjeeling|matcha", null, "Thé noir ou vert", "glace|ice"],
  ["tisane|infusion", "camomille|verveine", "Tisane de camomille", null],
  ["tisane|infusion", "menthe", "Tisane de menthe poivrée", null],
  ["vin|vin rouge|vin blanc|vin rose", null, "Vin", null],
  ["lait (de |d )?soja|boisson (au |de )?soja", null, "Lait de soja", null],
  ["lait (de |d )?amande|boisson (a l |d )?amande", null, "Lait d'amande", null],
  ["lait (de |d )?avoine|boisson (a l |d )?avoine", null, "Lait d'avoine", null],
  ["lait (de |d )?riz|boisson (au |de )?riz", null, "Lait de riz", null],
  ["eau minerale|eau de source|eau gazeuse|eau plate|evian|volvic|perrier|vittel|cristaline|badoit|contrex|vichy", null, "Eau", null],
  [PATES, "sans gluten|gluten free|riz|mais|rice|corn", "Pâtes sans gluten (riz ou maïs)", "fruit"],
  [PATES, null, "Pâtes de blé", "fruit"],
  ["couscous|semoule", null, "Semoule et couscous", null],
  ["boulgour|bulgur", null, "Boulgour", null],
  ["cacahuete|arachide|peanut", SUCRE_SALE, "Cacahuètes enrobées ou aromatisées", null],
  [FRUITS_SECS, SUCRE_SALE, "Oléagineux grillés et salés", null],
  ["pringles", null, "Pringles et chips reconstituées", null],
  ["chips|crisps", null, "Chips aromatisées", null],
  ["crepe|gaufre|waffle", null, "Crêpes et gaufres", null],
  ["biscuit|cookie|gateau|brioche|madeleine|croissant|viennoiserie|cake|muffin|sable|palmier|galette", null, "Gâteaux, biscuits et viennoiseries", null],
  ["cereales", "petit dejeuner|petit dej|chocolat|miel|fourre", "Céréales du petit-déjeuner", null],
  ["corn flakes|chocapic|frosties|special k", null, "Céréales du petit-déjeuner", null],
  ["reglisse", null, "Réglisse", null],
  ["bonbon|gummies|haribo|candy|sucette|confiserie|marshmallow|guimauve", null, "Bonbons gélifiés", null],
  ["jambon", "parme|serrano|cru|sec", "Jambon de Parme", null],
  ["jambon", null, "Jambon blanc", null],
  ["saucisson", null, "Saucisson sec", null],
  ["merguez", null, "Merguez", null],
  ["bacon|lardons", null, "Bacon", null],
  ["saucisse|knacki|hot dog|francfort", null, "Saucisse type knacki ou Strasbourg", null],
  ["pizza", null, "Pizza", null],
  ["nuggets|poisson pane|cordon bleu", null, "Nuggets et poisson pané", null],
  ["glace|creme glacee|sorbet", null, "Glace", null],
  ["cola|limonade|soda|boisson gazeuse", null, "Boissons gazeuses sucrées", null],
  ["jus d orange", null, "Jus d'orange", null],
  ["jus de pomme", null, "Jus de pomme", null],
  ["yaourt|yogourt|yogurt", null, "Yaourt nature", null],
  ["chocolat noir|excellence|lindt", null, "Chocolat noir", null],
  ["chocolat", null, "Chocolat au lait", null],
  ["compote|puree de fruits", "sans sucre|allegee|nature|100|sans sucres", "Compote sans sucre ajouté", null],
  ["compote|puree de fruits", null, "Compote sucrée", null],
  ["pain", "sans gluten|gluten free", "Pain sans gluten", null],
  ["pain|baguette|toast", null, "Pain de blé", null],
  ["lait|lait demi ecreme|lait entier|lait ecreme|lait ucc|lait uht", null, "Lait de vache", "chocolat|fraise|vanille|coco|biscuit|gateau|glace|creme|riz"],
];

function a(re: string, t: string, debut = false): boolean {
  return new RegExp(" (?:" + re + (debut ? ")\\w* " : ")s? ")).test(t);
}

// Aliments « simples » reconnus directement par leur nom (lentilles, quinoa, riz, poulet, banane…).
const SIMPLES = ["Céréales et féculents", "Légumes", "Fruits", "Légumineuses et soja", "Viandes, poissons, œufs", "Noix et graines"];
const PREPARE = "dessert|gateau|biscuit|compote|confiture|jus|sirop|boisson|soupe|plat|sauce|salade|quiche|tarte|barre|sandwich|burger|cassoulet|prepare|cuisine|puree|lait|creme|flan|pane|chips|snack|conserve";

const AUTRES = ["Laitages et alternatives", "Boissons", "Sauces et condiments", "Sucres et douceurs"];

function parNom(t: string) {
  const prepare = a(PREPARE, t, true);
  let meilleur: { nom: string; poids: number } | null = null;
  for (const f of aliments) {
    const simple = SIMPLES.includes(f.categorie);
    if (simple ? prepare : !AUTRES.includes(f.categorie)) continue;
    const mini = simple ? 4 : 5;
    const termes = [...f.nom.split(/[(),]| et | ou /), ...(f.mots ?? [])].map((x) => norm(x).trim()).filter((x) => x.length >= mini);
    for (const m of termes) if (a(m.replace(/ /g, "s? "), t) && (!meilleur || m.length > meilleur.poids)) meilleur = { nom: f.nom, poids: m.length };
  }
  return meilleur ? meilleur.nom : null;
}

function reponse(cible: string, situation: SituationId): Resultat | null {
  const f = aliments.find((x) => x.nom === cible);
  if (!f) return null;
  let [v, note] = f[situation];
  if (situation === "coeliaque" && v === "v") {
    v = "o";
    note = "Ce type de produit ne contient pas de gluten naturellement, mais je n'ai pas sa liste d'ingrédients. Lis le paquet : il peut contenir des traces de gluten (contamination croisée, atelier qui travaille aussi du gluten) ; cherche la mention « sans gluten ».";
  }
  return { verdict: v, lignes: [{ v, texte: note }, { v: "o", texte: "Je n'ai pas la liste des ingrédients : avis d'après le type de produit (« " + cible + " »). Lis l'étiquette." }] };
}

export function avisParType(nom: string, situation: SituationId): Resultat | null {
  const t = norm(nom);
  for (const [re, cible] of famillesScan) {
    if (new RegExp(" (?:" + re + ")(?:s|x)? ").test(t)) return reponse(cible, situation);
  }
  const simple = parNom(t);
  for (const [mots, aussi, cible, sauf] of TYPES) {
    if (!a(mots, t) || (aussi && !a(aussi, t, true)) || (sauf && a(sauf, t))) continue;
    return reponse(cible, situation);
  }
  return simple ? reponse(simple, situation) : null;
}
