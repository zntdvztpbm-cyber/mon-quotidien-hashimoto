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

export { categories, normaliser };
export type { Avis, Verdict };

export type SituationId =
  | "coeliaque"
  | "sii"
  | "hashimoto"
  | "basedow"
  | "lupus"
  | "polyarthrite"
  | "diabete1"
  | "diabete2"
  | "sopk"
  | "crohn"
  | "rectocolite"
  | "cancer";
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
];

const nouveaux: AlimentBase[] = [
  { nom: "Algues (nori, wakamé, kombu)", categorie: "Sauces et condiments", mots: ["nori", "wakamé", "kombu", "sushi", "algue"], coeliaque: ["o", "Nature, elles sont sans gluten, mais les algues assaisonnées ou les préparations du commerce sont à vérifier."], sii: ["v", "Le nori est pauvre
