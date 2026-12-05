// Règles pour le diabète, le SOPK, Crohn, la rectocolite et le cancer.
import { ADDITIFS_MICI, cherche, edulc, liste, type Ligne } from "./analyse-motifs";

type Ctx = {
  t: string;
  tAdd: string;
  sucres: number | null;
  transforme: boolean;
  alcool: boolean;
  charcut: boolean;
  connu: boolean;
  L: Ligne[];
  o: (texte: string) => void;
  r: (texte: string) => void;
  v: (texte: string) => void;
};

export function regles2(situation: string, c: Ctx): void {
  const { t, tAdd, sucres, transforme, alcool, charcut, connu, L, o, r, v } = c;
  switch (situation) {
    case "diabete1":
    case "diabete2":
    case "sopk": {
      const d1 = situation === "diabete1";
      const sopk = situation === "sopk";
      if (sucres !== null) {
        const g = String(Math.round(sucres * 10) / 10).replace(".", ",");
        if (sucres >= 15) {
          if (sopk) o("Beaucoup de sucres (" + g + " g pour 100 g) : petite quantité.");
          else r("Beaucoup de sucres (" + g + " g pour 100 g) : ils font monter vite la glycémie." + (d1 ? " Garde le sucre rapide pour resucrer les hypoglycémies." : ""));
        } else if (sucres >= 5) o(g + " g de sucres pour 100 g : à compter dans tes glucides.");
        else v("Peu de sucres (" + g + " g pour 100 g). Regarde quand même la ligne « glucides » et la portion.");
      }
      if (edulc(t, tAdd)) o("Contient des édulcorants ou des polyols : lis l'étiquette, ils peuvent apporter des glucides.");
      if (alcool) o("Contient de l'alcool : il peut faire baisser la glycémie. Occasionnellement, jamais à jeun, avec un repas.");
      if (transforme) o("Produit très transformé, souvent salé, gras ou sucré : lis la ligne « glucides » de l'étiquette.");
      if (L.length === 0 && connu) v("Rien de particulier à signaler dans la liste. Regarde la ligne « glucides » de l'étiquette.");
      break;
    }
    case "crohn":
    case "rectocolite": {
      const ad = cherche(t, ADDITIFS_MICI).concat(/ e407 | e407a | e466 | e471 | e472[a-f] | e432 | e433 | e434 | e435 | e436 /.test(tAdd) ? ["additifs (émulsifiants, épaississants)"] : []);
      const a = Array.from(new Set(ad));
      if (a.length > 0) o("Contient des additifs que les experts conseillent de limiter : " + liste(a) + ".");
      if (edulc(t, tAdd)) o("Contient des édulcorants ou des polyols : les experts conseillent de les limiter.");
      if (transforme) o("Produit ultra-transformé : les experts conseillent de limiter ces produits.");
      if (alcool) o("Contient de l'alcool : à limiter, selon ta tolérance.");
      if (L.length === 0 && connu) v("Aucun additif à limiter repéré dans la liste.");
      break;
    }
    case "cancer": {
      if (charcut) r("Charcuterie ou nitrites : classés cancérogènes par l'OMS, le mieux est d'en manger le moins possible. Pendant les traitements, manger assez passe avant.");
      if (alcool) r("Contient de l'alcool : pour la prévention, le mieux est de ne pas en boire. Pendant les traitements, les équipes conseillent de l'arrêter.");
      if (transforme) o("Produit très transformé : à limiter quand tu manges normalement. Pendant les traitements, manger assez et se faire plaisir comptent d'abord.");
      if (sucres !== null && sucres >= 15) o("Produit sucré : occasionnellement quand tu manges normalement.");
      if (L.length === 0 && connu) v("Rien de particulier à signaler dans la liste.");
      break;
    }
  }
}
