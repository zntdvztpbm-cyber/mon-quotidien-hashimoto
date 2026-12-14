// Produits industriels courants : génère l'avis des 12 situations à partir de codes (voir familles-a.ts).
import type { Aliment, Avis, Verdict } from "./aliments";
import type { SituationId } from "./avis";
import { FAMILLES_A } from "./familles-a";
import { FAMILLES_B } from "./familles-b";

type Autre = Exclude<SituationId, "coeliaque" | "sii" | "psoriasis" | "rhumatisme-psoriasique">;
const CAT: Record<string, string> = { P: "Produits transformés", B: "Boissons", U: "Sucres et douceurs", D: "Laitages et alternatives", S: "Sauces et condiments" };
const TOUT = [...FAMILLES_A, ...FAMILLES_B];

function combine(l: [Verdict, string][], vide: string): Avis {
  if (l.length === 0) return ["v", vide];
  const ordre = { v: 0, o: 1, r: 2 };
  let v: Verdict = "o";
  for (const [x] of l) if (ordre[x] > ordre[v]) v = x;
  return [v, l.map((x) => x[1]).join(" ")];
}

function avisDe(codes: string, fn: string) {
  const [g, f, s, sel, c, u, e, al, caf, fec] = codes.split("").map(Number);
  const L = (...x: ([Verdict, string] | false)[]) => x.filter(Boolean) as [Verdict, string][];
  const rien = "Rien de particulier à signaler pour ta situation.";
  const sucre = (d: number) => (d === 3 ? "Boisson sucrée : fait monter la glycémie très vite." : d === 2 ? "Beaucoup de sucres : ils font monter la glycémie." : "Sucres ajoutés : à compter dans tes glucides.");
  const edu = "Contient des édulcorants ou des polyols : lis l'étiquette, ils peuvent apporter des glucides.";
  const ultra = "Produit très transformé, souvent salé, gras ou sucré : lis la ligne « glucides » de l'étiquette.";
  const alc = "Contient de l'alcool : il peut faire baisser la glycémie. Occasionnellement, jamais à jeun, avec un repas.";
  const coeliaque: Avis =
    g === 2 ? ["r", "Contient du gluten (blé, orge ou seigle)."]
    : g === 1 ? ["o", "Vérifie la liste : du gluten peut se trouver dans ce type de produit, ou en traces (contamination croisée)."]
    : ["o", "Sans gluten par nature, mais un produit industriel peut en contenir des traces : cherche la mention « sans gluten »."];
  const sii: Avis =
    f === 2 ? ["r", "Riche en FODMAP : " + fn + "."]
    : f === 1 ? ["o", "À surveiller selon la portion : " + fn + "."]
    : ["v", "Pauvre en FODMAP en portion habituelle. Lis quand même la liste : ail, oignon et polyols en cachent parfois."];
  const thy = (basedow: boolean) =>
    combine(L(
      caf > 0 && (basedow ? (caf === 2 ? ["r", "Contient beaucoup de caféine : elle accélère le cœur et accentue la nervosité."] : ["o", "Contient de la caféine : à éviter ou à garder en très petite quantité, elle accentue la nervosité et les palpitations."]) : ["o", "Contient de la caféine : attends environ 1 heure après la prise de ton traitement avant d'en consommer, et demande le délai adapté à ton médecin ou à ton pharmacien."]),
      al === 1 && ["o", basedow ? "Contient de l'alcool : à limiter, il peut accentuer les palpitations et la nervosité." : "Contient de l'alcool : à limiter."],
      g === 2 && ["o", "Contient du gluten. Aucune raison de le supprimer, sauf maladie cœliaque prouvée (un peu plus fréquente avec une maladie de la thyroïde)."],
      s >= 2 && ["o", "Très sucré : à garder pour l'occasion."],
      u === 1 && ["o", "Produit ultra-transformé : à garder pour l'occasion."],
    ), rien);
  const lupus = combine(L(
    c > 0 && ["r", "Charcuterie très salée et riche en graisses saturées : à éviter autant que possible."],
    sel === 1 && ["o", "Riche en sel : à limiter (le lupus augmente le risque cardiovasculaire, et les corticoïdes accentuent l'effet du sel)."],
    al === 1 && ["o", "Contient de l'alcool : à limiter."],
    s >= 2 && ["o", "Très sucré : à limiter."],
  ), rien);
  const poly = combine(L(
    c === 2 && ["r", "Charcuterie très salée et riche en graisses saturées : à éviter autant que possible."],
    c === 1 && ["o", "Charcuterie : les recommandations conseillent de la limiter (sel, graisses saturées)."],
    al === 1 && ["o", "Contient de l'alcool : à limiter. Avec certains traitements (comme le méthotrexate), l'alcool est déconseillé : demande à ton médecin."],
    sel === 1 && ["o", "Riche en sel : à limiter."],
    s >= 2 && ["o", "Très sucré : à limiter."],
  ), rien);
  const d1 = combine(L(
    s > 0 && ["o", sucre(s) + (s >= 2 ? " Garde-le pour de rares occasions ou pour resucrer une hypoglycémie." : "")],
    s === 0 && fec === 1 && ["o", "Féculent : à compter dans tes glucides."],
    e === 1 && ["o", edu],
    al === 1 && ["o", alc],
    u === 1 && s === 0 && fec === 0 && ["o", ultra],
  ), "Peu d'effet sur la glycémie. Regarde quand même la ligne « glucides » de l'étiquette.");
  const d2 = combine(L(
    s >= 2 && ["r", sucre(s)],
    s === 1 && ["o", sucre(1)],
    s === 0 && fec === 1 && ["o", "Féculent raffiné : monte plus vite la glycémie. Préfère la version complète et compte-la dans tes glucides."],
    e === 1 && ["o", edu],
    al === 1 && ["o", alc],
    u === 1 && s === 0 && fec === 0 && ["o", ultra],
  ), "Peu d'effet sur la glycémie. Regarde quand même la ligne « glucides » de l'étiquette.");
  const sopk = combine(L(
    s === 3 && ["r", sucre(3)],
    s > 0 && s < 3 && ["o", s === 2 ? "Beaucoup de sucres : petite quantité." : sucre(1)],
    s === 0 && fec === 1 && ["o", "Féculent raffiné : préfère la version complète."],
    e === 1 && ["o", edu],
    u === 1 && s === 0 && fec === 0 && ["o", ultra],
  ), "Peu d'effet sur la glycémie. Regarde quand même la ligne « glucides » de l'étiquette.");
  const mici = combine(L(
    u === 1 && ["o", "Produit ultra-transformé : les experts conseillent de limiter ces produits."],
    e === 1 && ["o", "Contient des édulcorants ou des polyols : les experts conseillent de les limiter."],
    al === 1 && ["o", "Contient de l'alcool : à limiter, selon ta tolérance."],
  ), rien + " Garde ce qui te réussit.");
  const cancer = combine(L(
    c > 0 && ["r", "Charcuterie ou nitrites : classés cancérogènes par l'OMS, le mieux est d'en manger le moins possible. Pendant les traitements, manger assez passe avant."],
    al === 1 && ["r", "Contient de l'alcool : pour la prévention, le mieux est de ne pas en boire. Pendant les traitements, les équipes conseillent de l'arrêter."],
    u === 1 && ["o", "Produit très transformé : à limiter quand tu manges normalement. Pendant les traitements, manger assez et se faire plaisir comptent d'abord."],
    s >= 2 && u === 0 && ["o", "Produit sucré : occasionnellement quand tu manges normalement."],
  ), "Rien de particulier à signaler. Pendant les traitements, manger assez passe avant tout.");
  const hypertension = combine(L(
    c === 2 && ["r", "Charcuterie très salée : à éviter ou à garder pour de rares occasions."],
    c === 1 && ["o", "Charcuterie : contient pas mal de sel, petite quantité."],
    sel === 1 && c === 0 && ["o", "Riche en sel : en petite quantité, et pas tous les jours."],
    al === 1 && ["o", "L'alcool fait monter la tension : le moins possible."],
    s === 3 && ["o", "Boisson sucrée : à limiter, l'eau reste la meilleure boisson."],
  ), "Rien de particulier à signaler pour ta tension. Regarde quand même la ligne « sel » de l'étiquette.");
  return { coeliaque, sii, autres: { hashimoto: thy(false), basedow: thy(true), lupus, polyarthrite: poly, diabete1: d1, diabete2: d2, sopk, crohn: mici, rectocolite: mici, cancer, hypertension } as Record<Autre, Avis> };
}

export const famillesBase: Aliment[] = TOUT.map(([nom, cat, mots, , codes, fn]) => {
  const a = avisDe(codes, fn);
  return { nom, categorie: CAT[cat], mots: mots.split(","), coeliaque: a.coeliaque, sii: a.sii };
});
export const famillesAutres: Record<string, Record<Autre, Avis>> = Object.fromEntries(TOUT.map(([nom, , , , codes, fn]) => [nom, avisDe(codes, fn).autres]));
// Pour le scanner : mots-clés (regex) → nom de la fiche.
export const famillesScan: [string, string][] = TOUT.map(([nom, , , re]) => [re, nom]);
