// Analyse d'un produit (liste d'ingrédients) selon la situation choisie.
// Repère indicatif : on ne conclut « vert » que si la liste d'ingrédients est connue.
import {
  ADDITIFS_MICI, AVOINE, ALCOOL, ALGUES, CAFE, CAFEINE, CHARCUT, FODMAP_FORT, FODMAP_MOYEN, GLUTEN, NITRITES, POLYOLS,
  cherche, edulc, liste, norm, ordre,
  type Produit, type Resultat, type Verdict, type Ligne,
} from "./analyse-motifs";
import { regles2 } from "./analyse2";

export type { Produit, Resultat, Verdict, Ligne };

// Sépare les phrases « peut contenir des traces de… » (contamination croisée) de la vraie composition.
function separer(texte: string): { propre: string; traces: string } {
  const re = /(?:peut|peuvent|pourrait|pourraient) contenir[^.;]*|contient (?:des )?traces[^.;]*|traces? (?:[ée]ventuelles? )?(?:de|d['’])[^.;]*|(?:fabriqu[ée]s?|produits?|pr[ée]par[ée]s?|conditionn[ée]s?)[^.;]{0,25}(?:atelier|usine|ligne)[^.;]*|may contain[^.;]*/gi;
  const traces: string[] = [];
  const propre = texte.replace(re, (m) => {
    traces.push(m);
    return " ";
  });
  return { propre, traces: traces.join(" ") };
}

export function analyser(p: Produit, situation: string): Resultat {
  const { propre, traces } = separer(p.ingredients);
  const t = norm(propre);
  const connu = propre.trim().length > 0;
  const add = p.additifs.map((a) => a.replace("en:", "").toLowerCase());
  const tAdd = " " + add.join(" ") + " ";
  const L: Ligne[] = [];
  const o = (texte: string) => L.push({ v: "o", texte });
  const r = (texte: string) => L.push({ v: "r", texte });
  const v = (texte: string) => L.push({ v: "v", texte });

  const gluten = cherche(t, GLUTEN);
  const tagGluten = p.allergenes.includes("en:gluten");
  const sansGluten = p.labels.includes("en:no-gluten");
  const tracesGluten = p.traces.includes("en:gluten") || cherche(norm(traces), GLUTEN).length > 0 || (tagGluten && connu && gluten.length === 0);
  const nitrites = cherche(t, NITRITES).length > 0 || /\be249|e250|e251|e252/.test(tAdd);
  const charcut = cherche(t, CHARCUT).length > 0 || nitrites;
  const alcool = cherche(t.replace(/ vinaigre (?:de |d )?\w+ /g, " "), ALCOOL).length > 0;
  const sucres = p.sucres;
  const transforme = p.nova === 4;

  switch (situation) {
    case "coeliaque": {
      const avoine = cherche(t, AVOINE);
      if (sansGluten) v("Le produit porte la mention « sans gluten ».");
      else if (gluten.length > 0) r("Contient du gluten : " + liste(gluten) + ".");
      else if (avoine.length > 0) r("Contient de l'avoine : sauf mention « sans gluten », elle est souvent contaminée par le gluten.");
      else if (tagGluten && !connu) o("Cette fiche signale du gluten (ingrédient ou traces), mais je n'ai pas la liste des ingrédients : lis le paquet.");
      else if (tracesGluten) o("Lis le paquet : ce produit ne contient pas de gluten dans ses ingrédients, mais il peut en contenir des traces (contamination croisée : il est fabriqué dans un atelier qui travaille aussi du gluten). Le risque dépend de ta sensibilité : demande conseil à ton médecin ou à ton diététicien.");
      else if (connu) v("Aucun ingrédient contenant du gluten dans la liste. Cherche quand même la mention « sans gluten » : la contamination croisée n'apparaît pas toujours.");
      break;
    }
    case "sii": {
      const fort = cherche(t, FODMAP_FORT).concat(cherche(t, POLYOLS)).concat(/ e420 | e421 | e965 | e966 | e967 | e953 /.test(tAdd) ? ["polyols"] : []);
      const moyen = cherche(t, FODMAP_MOYEN).concat(gluten.length > 0 && !sansGluten ? ["blé ou seigle (fructanes)"] : []);
      const f = Array.from(new Set(fort));
      if (f.length > 0) r("Riche en FODMAP : " + liste(f) + ".");
      if (moyen.length > 0) o("À surveiller selon la portion : " + liste(moyen) + ".");
      if (connu && L.length === 0) v("Aucun ingrédient riche en FODMAP repéré dans la liste. Les arômes et les épices peuvent en cacher : lis la liste.");
      break;
    }
    case "hashimoto":
    case "basedow": {
      const algues = cherche(t, ALGUES);
      const caf = cherche(t, CAFE);
      const cafeine = cherche(t, CAFEINE);
      const basedow = situation === "basedow";
      if (algues.length > 0) {
        if (basedow) r("Contient des algues, très riches en iode : à éviter sans avis médical.");
        else o("Contient des algues, très riches en iode : à garder pour de petites occasions.");
      }
      if (caf.length > 0 || cafeine.length > 0) {
        if (basedow && caf.length > 0) r("Contient du café, du thé ou du guarana : la caféine accélère le cœur et accentue la nervosité.");
        else if (basedow) o("Contient de la caféine : à éviter ou à garder en très petite quantité, elle accentue la nervosité et les palpitations.");
        else o("Contient de la caféine : attends environ 1 heure après la prise de ton traitement avant d'en consommer, et demande le délai adapté à ton médecin ou à ton pharmacien.");
      }
      if (gluten.length > 0 && !sansGluten) o("Contient du gluten (" + liste(gluten) + "). Attention si tu évites le gluten : la maladie cœliaque est un peu plus fréquente avec une maladie de la thyroïde.");
      if (basedow && alcool) o("Contient de l'alcool : à limiter, il peut accentuer les palpitations et la nervosité.");
      if (connu && L.length === 0) v("Rien de particulier à signaler dans la liste pour ta situation.");
      break;
    }
    case "lupus":
    case "polyarthrite":
    case "psoriasis":
    case "rhumatisme-psoriasique": {
      const lupus = situation === "lupus";
      if (charcut) {
        const bacon = / bacon /.test(t);
        if (lupus || bacon) r("Charcuterie très salée et riche en graisses saturées : à éviter autant que possible.");
        else o("Charcuterie : les recommandations conseillent de la limiter (sel, graisses saturées).");
      }
      if (alcool && situation === "psoriasis") o("Contient de l'alcool : à limiter, il peut déclencher des poussées. Avec certains traitements (comme le méthotrexate), il est déconseillé : demande à ton médecin.");
      else if (alcool) o("Contient de l'alcool : à limiter. Avec certains traitements (comme le méthotrexate), l'alcool est déconseillé : demande à ton médecin.");
      if (connu && L.length === 0) v("Rien de particulier à signaler dans la liste pour ta situation.");
      break;
    }
    case "hypertension": {
      // Sel pour 100 g : plus de 1,5 g = beaucoup, 0,3 g ou moins = peu (repères européens d'étiquetage).
      const sel = p.sel ?? null;
      if (sel !== null) {
        const g = String(Math.round(sel * 100) / 100).replace(".", ",");
        if (sel > 1.5) r("Très salé (" + g + " g de sel pour 100 g) : à éviter ou à garder pour de rares occasions.");
        else if (sel > 0.3) o(g + " g de sel pour 100 g : en petite quantité, et pas tous les jours.");
        else v("Peu salé (" + g + " g de sel pour 100 g).");
      } else if (charcut) o("Charcuterie : souvent très salée, petite quantité.");
      else if (/ (sel|sodium|bouillon|sauce soja) /.test(t)) o("Contient du sel : regarde la ligne « sel » de l'étiquette.");
      if (/ reglisse /.test(t)) r("Contient de la réglisse : elle fait monter la tension.");
      if (alcool) o("Contient de l'alcool : il fait monter la tension, le moins possible.");
      if (connu && L.length === 0) v("Rien de particulier à signaler dans la liste. Regarde quand même la ligne « sel » de l'étiquette.");
      break;
    }
    default:
      regles2(situation, { t, tAdd, sucres, transforme, alcool, charcut, connu, L, o, r, v });
  }

  if (!connu && L.every((l) => l.v === "v")) {
    return { verdict: "?", lignes: [{ v: "o", texte: "Je n'ai pas la liste des ingrédients de ce produit : lis l'étiquette, ou tape la liste ci-dessous." }] };
  }
  let verdict: Verdict = "v";
  for (const l of L) if (ordre[l.v] > ordre[verdict]) verdict = l.v;
  const lignes = L.filter((l) => verdict === "v" || l.v !== "v");
  if (!connu) lignes.push({ v: "o", texte: "Liste d'ingrédients absente : cet avis est incomplet. Lis l'étiquette." });
  return { verdict, lignes };
}
