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

export { categories, normaliser };
export type { Avis, Verdict };

export type SituationId = "coeliaque" | "sii" | "hashimoto" | "basedow" | "lupus" | "polyarthrite";
type AutreId = "hashimoto" | "basedow" | "lupus" | "polyarthrite";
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
];

const nouveaux: AlimentBase[] = [
  { nom: "Algues (nori, wakamé, kombu)", categorie: "Sauces et condiments", mots: ["nori", "wakamé", "kombu", "sushi", "algue"], coeliaque: ["o", "Nature, elles sont sans gluten, mais les algues assaisonnées ou les préparations du commerce sont à vérifier."], sii: ["v", "Le nori est pauvre en FODMAP."] },
  { nom: "Crevettes et fruits de mer", categorie: "Viandes, poissons, œufs", mots: ["crevette", "moules", "huîtres", "coquillages"], coeliaque: ["v", "Nature. Les beignets et les panures contiennent du gluten."], sii: ["v", "Pauvres en FODMAP."] },
  { nom: "Sel de table", categorie: "Sauces et condiments", mots: ["sel", "sel iodé", "sel de mer"], coeliaque: ["v", "Naturellement sans gluten."], sii: ["v", "Pauvre en FODMAP."] },
];

const table = new Map<string, string[]>();
for (const l of lignes) {
  const p = l.split("|");
  table.set(p[0], p.slice(1));
}

function avis(code: string | undefined, suffixe: string): Avis {
  if (!code) return ["v", "Rien de particulier à signaler."];
  return [code[0] as Verdict, notes[Number(code.slice(1))] + suffixe];
}

export const aliments: Aliment[] = [...base, ...nouveaux].map((a) => {
  const c = table.get(a.nom) ?? [];
  const g = gluten[a.nom] ? " Attention si tu évites le gluten : " + gluten[a.nom] + "." : "";
  return {
    ...a,
    hashimoto: avis(c[0], g),
    basedow: avis(c[1], g),
    lupus: avis(c[2], ""),
    polyarthrite: avis(c[3], ""),
  };
});
