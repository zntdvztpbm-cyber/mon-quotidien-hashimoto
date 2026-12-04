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
  { nom: "Haricots verts", categorie
