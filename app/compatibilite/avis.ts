import {
  aliments as base,
  categories,
  normaliser,
  situations as situationsBase,
  type Aliment as AlimentBase,
  type Avis,
  type Verdict,
} from "./aliments";
import { gluten } from "./avis-gluten";
import { lignes } from "./avis-lignes";
import { notes } from "./avis-notes";
import { lignes2 } from "./avis2-lignes";
import { notes2a } from "./avis2-notes-a";
import { notes2b } from "./avis2-notes-b";
import { compotesBase, compotesAutres } from "./compotes";
import { famillesBase, famillesAutres } from "./familles";
import { avisHypertension } from "./hypertension";

export { categories, normaliser };
export type { Avis, Verdict };

export type SituationId =
  | "coeliaque"
  | "sii"
  | "hashimoto"
  | "basedow"
  | "lupus"
  | "polyarthrite"
  | "psoriasis"
  | "rhumatisme-psoriasique"
  | "diabete1"
  | "diabete2"
  | "sopk"
  | "crohn"
  | "rectocolite"
  | "cancer"
  | "hypertension";
type AutreId = Exclude<SituationId, "coeliaque" | "sii">;
export type Aliment = AlimentBase & Record<AutreId, Avis>;

export const situations: { id: SituationId; label: string; aide: string }[] = [
  ...situationsBase,
  {
    id: "hashimoto",
    label: "Hashimoto",
    aide: "Il n'y a presque pas d'interdits. Vert : rien à signaler ou bon choix. Orange : à garder en petite quantité ou à surveiller. Rouge : à éviter.",
  },
  {
    id: "basedow",
    label: "Basedow",
    aide: "Il n'y a presque pas d'interdits. Vert : rien à signaler ou bon choix. Orange : à garder en petite quantité ou à surveiller. Rouge : à éviter (excès d'iode, caféine).",
  },
  {
    id: "lupus",
    label: "Lupus",
    aide: "Aucun aliment ne guérit ni n'aggrave le lupus à lui seul. Vert : bon choix. Orange : à garder en petite quantité. Rouge : à éviter.",
  },
  {
    id: "polyarthrite",
    label: "Polyarthrite rhumatoïde",
    aide: "Aucun aliment ne guérit la polyarthrite. Vert : bon choix. Orange : à garder en petite quantité. Rouge : à éviter.",
  },
  {
    id: "psoriasis",
    label: "Psoriasis",
    aide: "Aucun aliment ne guérit le psoriasis. Vert : bon choix. Orange : à garder en petite quantité. Rouge : à éviter.",
  },
  {
    id: "rhumatisme-psoriasique",
    label: "Rhumatisme psoriasique",
    aide: "Aucun aliment ne guérit le rhumatisme psoriasique. Vert : bon choix. Orange : à garder en petite quantité. Rouge : à éviter.",
  },
  {
    id: "diabete1",
    label: "Diabète de type 1",
    aide: "Vert : peu d'effet sur la glycémie ou bon choix. Orange : glucides à compter ou petite quantité. Rouge : fait monter très vite la glycémie (à garder pour resucrer une hypoglycémie ou pour de rares occasions).",
  },
  {
    id: "diabete2",
    label: "Diabète de type 2",
    aide: "Vert : peu d'effet sur la glycémie ou bon choix. Orange : glucides à compter ou petite quantité. Rouge : fait monter très vite la glycémie.",
  },
  {
    id: "sopk",
    label: "SOPK",
    aide: "Il n'y a pas d'interdit. Vert : bon choix. Orange : petite quantité ou à surveiller. Rouge : fait monter très vite la glycémie.",
  },
  {
    id: "crohn",
    label: "Maladie de Crohn",
    aide: "Ces avis valent surtout en rémission. En poussée, ou si ton intestin est rétréci, la note précise quoi adapter. Vert : bon choix. Orange : à adapter ou à limiter.",
  },
  {
    id: "rectocolite",
    label: "Rectocolite hémorragique",
    aide: "Ces avis valent surtout en rémission. En poussée, la note précise quoi adapter. Vert : bon choix. Orange : à adapter ou à limiter.",
  },
  {
    id: "cancer",
    label: "Cancer",
    aide: "Pendant les traitements, manger assez passe avant tout. Vert : bon choix. Orange : à limiter quand tu manges normalement. Rouge : à éviter autant que possible.",
  },
  {
    id: "hypertension",
    label: "Hypertension",
    aide: "Le sel est le principal repère. Vert : bon choix. Orange : contient pas mal de sel, petite quantité. Rouge : très salé, à éviter.",
  },
];

const nouveaux: AlimentBase[] = [
  { nom: "Algues (nori, wakamé, kombu)", categorie: "Sauces et condiments", mots: ["nori", "wakamé", "kombu", "sushi", "algue"], coeliaque: ["o", "Nature, elles sont sans gluten, mais les algues assaisonnées ou les préparations du commerce sont à vérifier."], sii: ["v", "Le nori est pauvre en FODMAP."] },
  { nom: "Crevettes et fruits de mer", categorie: "Viandes, poissons, œufs", mots: ["crevette", "moules", "huîtres", "coquillages"], coeliaque: ["v", "Nature. Les beignets et les panures contiennent du gluten."], sii: ["v", "Pauvres en FODMAP."] },
  { nom: "Sel de table", categorie: "Sauces et condiments", mots: ["sel", "sel iodé", "sel de mer"], coeliaque: ["v", "Naturellement sans gluten."], sii: ["v", "Pauvre en FODMAP."] },
];

const pool2 = [...notes2a, ...notes2b];

function lire(liste: string[]) {
  const t = new Map<string, string[]>();
  for (const l of liste) {
    const p = l.split("|");
    t.set(p[0], p.slice(1));
  }
  return t;
}
const table = lire(lignes);
const table2 = lire(lignes2);

function avis(code: string | undefined, pool: string[], suffixe: string): Avis {
  if (!code) return ["v", "Rien de particulier à signaler."];
  return [code[0] as Verdict, pool[Number(code.slice(1))] + suffixe];
}

// Psoriasis et rhumatisme psoriasique : mêmes repères que la polyarthrite (alimentation saine, sel, charcuterie),
// avec leurs propres phrases pour le gluten, l'alcool et le nom de la maladie.
const GLUTEN_PSO = "Supprimer le gluten n'est conseillé que si une prise de sang montre des anticorps liés au gluten : parles-en à ton médecin.";
function pso([v, note]: Avis, peau: boolean): Avis {
  const nom = peau ? "le psoriasis" : "le rhumatisme psoriasique";
  if (/polyarthrite/.test(note) && /gluten/.test(note)) return [v, GLUTEN_PSO];
  if (peau && /alcool/i.test(note)) return [v, "À limiter : l'alcool peut déclencher des poussées. Avec certains traitements (comme le méthotrexate), il est déconseillé : demande à ton médecin."];
  return [v, note.replace(/la polyarthrite/g, nom)];
}

export const aliments: Aliment[] = [...base, ...nouveaux, ...compotesBase, ...famillesBase].map((a) => {
  const c = table.get(a.nom) ?? [];
  const d = table2.get(a.nom) ?? [];
  const g = gluten[a.nom] ? " Attention si tu évites le gluten : " + gluten[a.nom] + "." : "";
  const r = {
    ...a,
    hashimoto: avis(c[0], notes, g),
    basedow: avis(c[1], notes, g),
    lupus: avis(c[2], notes, ""),
    polyarthrite: avis(c[3], notes, ""),
    diabete1: avis(d[0], pool2, ""),
    diabete2: avis(d[1], pool2, ""),
    sopk: avis(d[2], pool2, ""),
    crohn: avis(d[3], pool2, ""),
    rectocolite: avis(d[4], pool2, ""),
    cancer: avis(d[5], pool2, ""),
    hypertension: avisHypertension(a.nom, a.categorie),
  };
  const m = { ...r, ...(compotesAutres[a.nom] ?? famillesAutres[a.nom] ?? {}) };
  return { ...m, psoriasis: pso(m.polyarthrite, true), "rhumatisme-psoriasique": pso(m.polyarthrite, false) };
});
