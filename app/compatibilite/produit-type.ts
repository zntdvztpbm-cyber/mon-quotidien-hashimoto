// Quand la liste d'ingrédients manque : avis d'après le type de produit (pâtes, cacahuètes caramélisées…).
import { aliments, type SituationId } from "./avis";
import { norm, type Resultat, type Verdict } from "./analyse-motifs";

const PATES =
  "pates|pasta|spaghetti|linguine|tagliatelle|fettuccine|penne|fusilli|farfalle|macaroni|coquillette|torsade|lasagne|vermicelle|capellini|cheveux d ange|risone|risoni|orzo|nouille|noodle|rigatoni|bucatini|conchiglie|cannelloni|tortiglioni";
const FRUITS_SECS = "noix|amande|noisette|pistache|cajou|pecan|macadamia|melange apero|fruits secs";
const SUCRE_SALE = "caramel|enrobe|grille|sale|aromatise|apero|chocolat|croustill|chouchous|miel";

// [mots du nom du produit, mots obligatoires en plus, aliment de la liste, mots qui annulent]
const TYPES: [string, string | null, string, string | null][] = [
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
  ["chocolat noir", null, "Chocolat noir", null],
  ["chocolat", null, "Chocolat au lait", null],
  ["compote|puree de fruits", "sans sucre|allegee|nature|100|sans sucres", "Compote sans sucre ajouté", null],
  ["compote|puree de fruits", null, "Compote sucrée", null],
  ["pain", "sans gluten|gluten free", "Pain sans gluten", null],
  ["pain|baguette|toast", null, "Pain de blé", null],
];

function a(re: string, t: string, debut = false): boolean {
  return new RegExp(" (?:" + re + (debut ? ")\\w* " : ")s? ")).test(t);
}

// Aliments « simples » reconnus directement par leur nom (lentilles, quinoa, riz, poulet, banane…).
const SIMPLES = ["Céréales et féculents", "Légumes", "Fruits", "Légumineuses et soja", "Viandes, poissons, œufs", "Noix et graines"];
const PREPARE = "dessert|gateau|biscuit|compote|confiture|jus|sirop|boisson|soupe|plat|sauce|salade|quiche|tarte|barre|sandwich|burger|cassoulet|prepare|cuisine|puree|lait|creme|flan|pane|chips|snack|conserve";

function parNom(t: string) {
  if (a(PREPARE, t, true)) return null;
  let meilleur: { nom: string; poids: number } | null = null;
  for (const f of aliments) {
    if (!SIMPLES.includes(f.categorie)) continue;
    const termes = [...f.nom.split(/[(),]| et | ou /), ...(f.mots ?? [])].map((x) => norm(x).trim()).filter((x) => x.length >= 4);
    for (const m of termes) if (a(m.replace(/ /g, "s? "), t) && (!meilleur || m.length > meilleur.poids)) meilleur = { nom: f.nom, poids: m.length };
  }
  return meilleur ? meilleur.nom : null;
}

export function avisParType(nom: string, situation: SituationId): Resultat | null {
  const t = norm(nom);
  const liste: [string, string | null, string, string | null][] = [...TYPES];
  const simple = parNom(t);
  if (simple) liste.push([".*", null, simple, null]);
  for (const [mots, aussi, cible, sauf] of liste) {
    if (!a(mots, t) || (aussi && !a(aussi, t, true)) || (sauf && a(sauf, t))) continue;
    const f = aliments.find((x) => x.nom === cible);
    if (!f) continue;
    let [v, note] = f[situation];
    const lignes: { v: Verdict; texte: string }[] = [];
    if (situation === "coeliaque" && v === "v") {
      v = "o";
      note = "Ce type de produit ne contient pas de gluten naturellement, mais je n'ai pas sa liste d'ingrédients. Lis le paquet : il peut contenir des traces de gluten (contamination croisée, atelier qui travaille aussi du gluten) ; cherche la mention « sans gluten ».";
    }
    lignes.push({ v, texte: note });
    lignes.push({ v: "o", texte: "Je n'ai pas la liste des ingrédients : avis d'après le type de produit (« " + cible + " »). Lis l'étiquette." });
    return { verdict: v, lignes };
  }
  return null;
}
