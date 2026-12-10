// Types et motifs de détection utilisés par analyse.ts.
export type Verdict = "v" | "o" | "r";
export type Produit = {
  nom: string;
  marque: string;
  image: string;
  ingredients: string;
  allergenes: string[];
  traces: string[];
  additifs: string[];
  labels: string[];
  nova: number | null;
  sucres: number | null;
  glucides?: number | null;
  sel?: number | null;
};
export type Ligne = { v: Verdict; texte: string };
export type Resultat = { verdict: Verdict | "?"; lignes: Ligne[] };

export function norm(s: string): string {
  return (
    " " +
    s
      .toLowerCase()
      .replace(/œ/g, "oe")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ") +
    " "
  );
}

export type Motif = [string, string];
export const FARINES = "ble noir|mais|riz|sarrasin|chataigne|pois chiche|pois|lentille|coco|amande|sorgho|manioc|quinoa|millet|soja|lupin|teff|banane|pomme de terre|fonio|noisette|chia|lin";
export const GLUTEN: Motif[] = [
  ["blé", "ble(?! noir)"],
  ["froment", "froment"],
  ["seigle", "seigle"],
  ["orge", "orge"],
  ["épeautre", "epeautre"],
  ["kamut", "kamut"],
  ["triticale", "triticale"],
  ["malt", "malt"],
  ["semoule ou couscous", "semoule|couscous|boulgour"],
  ["seitan", "seitan"],
  ["gluten", "gluten"],
  ["farine (sans précision)", "farine(?! (?:de |d )(?:" + FARINES + "))"],
];
export const AVOINE: Motif[] = [["avoine", "avoine"]];
export const NITRITES: Motif[] = [["nitrites ou nitrates", "nitrite|nitrate|e249|e250|e251|e252"]];
export const CHARCUT: Motif[] = [
  ["charcuterie", "jambon|lardon|bacon|saucisse|saucisson|chorizo|salami|mortadelle|rillette|merguez|coppa|andouille|boudin|pate de campagne|pate de foie|poitrine fumee"],
];
export const ALCOOL: Motif[] = [["alcool", "alcool|vin|biere|cidre|rhum|whisky|vodka|liqueur|kirsch|cognac"]];
export const ALGUES: Motif[] = [["algues", "algue|kelp|wakame|nori|kombu|spiruline|laitue de mer|dulse"]];
export const CAFE: Motif[] = [["café, thé ou guarana", "cafe|the|guarana|mate"]];
export const CAFEINE: Motif[] = [["caféine", "cafeine"]];
export const EDULC: Motif[] = [["édulcorants", "aspartame|sucralose|acesulfame|saccharine|stevia|glycoside de steviol|cyclamate|e950|e951|e954|e955|e960|e961|e962|e969"]];
export const POLYOLS: Motif[] = [["polyols", "sorbitol|mannitol|xylitol|maltitol|isomalt|lactitol|e420|e421|e965|e966|e967|e953|e966"]];
export const ADDITIFS_MICI: Motif[] = [
  ["carraghénane", "carraghenane|e407a?"],
  ["émulsifiants (E432 à E436, E466, E471 à E477)", "polysorbate|e43[2-6]|e466|carboxymethylcellulose|e47[1-7]|mono et diglycerides|esters d acides gras"],
  ["maltodextrine", "maltodextrine"],
];
export const FODMAP_FORT: Motif[] = [
  ["oignon", "oignon|echalote|ail|poireau"],
  ["inuline ou fibres de chicorée", "inuline|chicoree|oligofructose|fructo oligosaccharide|fos"],
  ["fructose ou sirop de glucose-fructose", "fructose|sirop de glucose fructose|sirop de fructose|sirop d agave|agave"],
  ["miel", "miel"],
];
export const FODMAP_MOYEN: Motif[] = [
  ["lait ou lactose", "lait|lactose|lactoserum|creme|yaourt|fromage frais|petit lait"],
  ["légumineuses", "pois chiche|lentille|haricot|feve|pois|houmous"],
  ["fruits riches en FODMAP", "pomme|poire|mangue|pasteque|abricot|peche|prune|cerise|nectarine|mure"],
  ["légumes riches en FODMAP", "champignon|chou fleur|artichaut|asperge|celeri"],
  ["noix de cajou ou pistaches", "cajou|pistache"],
];

export function cherche(t: string, liste: Motif[]): string[] {
  return liste.filter(([, re]) => new RegExp(" (?:" + re + ")s? ").test(t)).map(([nom]) => nom);
}
export function liste(a: string[]): string {
  return a.join(", ");
}
export const ordre: Record<Verdict, number> = { v: 0, o: 1, r: 2 };

export function edulc(t: string, tAdd: string): boolean {
  return cherche(t, EDULC).concat(cherche(t, POLYOLS)).length > 0 || / e95[0-9] | e96[0-9] | e420 | e421 /.test(tAdd);
}
