// Fiches « compote » : 2 aliments avec un avis pour chacune des 12 situations.
import type { Aliment, Avis } from "./aliments";
import type { SituationId } from "./avis";

type Autre = Exclude<SituationId, "coeliaque" | "sii" | "psoriasis" | "rhumatisme-psoriasique">;
const P = "Produits transformés";

export const compotesBase: Aliment[] = [
  {
    nom: "Compote sans sucre ajouté",
    categorie: P,
    mots: ["compote", "compote de pomme", "compote sans sucre", "compote allégée", "pomme-fraise", "purée de fruits"],
    coeliaque: ["v", "Naturellement sans gluten."],
    sii: ["o", "Pomme et poire sont riches en polyols : préfère une compote de fraise, de kiwi ou d'orange. Petite portion."],
  },
  {
    nom: "Compote sucrée",
    categorie: P,
    mots: ["compote sucrée", "compote classique", "dessert de fruits"],
    coeliaque: ["v", "Naturellement sans gluten."],
    sii: ["o", "Pomme et poire sont riches en polyols, et le sucre ajouté n'arrange rien : préfère une version sans sucre ajouté, de fraise ou de kiwi. Petite portion."],
  },
];

const t = (liste: [string, string][]) => liste as unknown as Avis[];
const sucre = "Du sucre est ajouté : à garder pour l'occasion. Préfère la version sans sucre ajouté.";

function f(a: [string, string][]): Record<Autre, Avis> {
  const [hashimoto, basedow, lupus, polyarthrite, diabete1, diabete2, sopk, crohn, rectocolite, cancer] = t(a);
  return { hashimoto, basedow, lupus, polyarthrite, diabete1, diabete2, sopk, crohn, rectocolite, cancer, hypertension: ["v", "Rien de particulier à signaler pour ta tension."] as Avis };
}

export const compotesAutres: Record<string, Record<Autre, Avis>> = {
  "Compote sans sucre ajouté": f([
    ["v", "Bon choix sans sucre ajouté : un fruit cuit, facile à intégrer au petit-déjeuner ou au goûter."],
    ["v", "Bon choix sans sucre ajouté : un fruit cuit, facile à intégrer au petit-déjeuner ou au goûter."],
    ["v", "Aucune raison de l'éviter dans le lupus."],
    ["v", "Aucune raison de l'éviter dans la polyarthrite."],
    ["o", "Les sucres du fruit sont à compter dans tes glucides, même sans sucre ajouté."],
    ["o", "Sans sucre ajouté, à compter dans tes glucides. Le fruit entier fait monter la glycémie plus doucement : préfère-le quand c'est possible."],
    ["o", "Sans sucre ajouté, en petite portion et au cours d'un repas. Le fruit entier est meilleur pour la glycémie."],
    ["v", "Souvent mieux tolérée que le fruit cru, car elle est cuite et sans peau. Garde ce qui te réussit."],
    ["v", "Souvent mieux tolérée que le fruit cru, car elle est cuite et sans peau. Garde ce qui te réussit."],
    ["v", "Bonne option si ton appétit est fragile ou si le fruit cru passe mal."],
  ]),
  "Compote sucrée": f([
    ["o", sucre],
    ["o", sucre],
    ["o", sucre],
    ["o", sucre],
    ["o", "Le sucre ajouté fait monter la glycémie plus vite : compte les glucides, ou choisis une version sans sucre ajouté."],
    ["r", "Le sucre ajouté fait monter la glycémie vite. Choisis une compote sans sucre ajouté, ou le fruit entier."],
    ["o", "Le sucre ajouté fait monter la glycémie : préfère la version sans sucre ajouté, en petite portion."],
    ["o", "Du sucre est ajouté : à limiter. La compote reste facile à digérer, surtout en version sans sucre ajouté."],
    ["o", "Du sucre est ajouté : à limiter. La compote reste facile à digérer, surtout en version sans sucre ajouté."],
    ["o", "À limiter quand tu manges normalement. Si ton appétit est fragile, manger passe avant tout."],
  ]),
};
