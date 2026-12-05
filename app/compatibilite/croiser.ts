// Croise les avis de toutes les maladies de la personne : le verdict retenu est le plus prudent,
// et chaque remarque indique la maladie qu'elle concerne.
import { analyser, type Produit, type Resultat, type Verdict, type Ligne } from "./analyse";
import { avisParType } from "./produit-type";
import type { SituationId } from "./avis";

export const NOMS_COURTS: Record<string, string> = {
  coeliaque: "Maladie cœliaque", sii: "Intestin irritable", hashimoto: "Hashimoto", basedow: "Basedow", lupus: "Lupus",
  polyarthrite: "Polyarthrite", diabete1: "Diabète de type 1", diabete2: "Diabète de type 2", sopk: "SOPK",
  crohn: "Crohn", rectocolite: "Rectocolite", cancer: "Cancer",
};

const ORDRE: Record<Verdict, number> = { v: 0, o: 1, r: 2 };

export function pire(verdicts: Verdict[]): Verdict {
  return verdicts.reduce<Verdict>((a, b) => (ORDRE[b] > ORDRE[a] ? b : a), "v");
}

// Un produit scanné ou une liste d'ingrédients, pour toutes les maladies à la fois.
export function croiserProduit(p: Produit & { typeNom?: string }, situations: SituationId[]): Resultat {
  const res = situations.map((s) => {
    const r = p.ingredients.trim() ? analyser(p, s) : (avisParType(p.typeNom || p.nom, s) ?? analyser(p, s));
    return { s, r };
  });
  if (res.length === 1) return res[0].r;

  const connus = res.filter((x) => x.r.verdict !== "?");
  if (connus.length === 0) return res[0].r;
  const verdict = pire(connus.map((x) => x.r.verdict as Verdict));

  const lignes: Ligne[] = [];
  const vues = new Set<string>();
  for (const { s, r } of res) {
    for (const l of r.lignes) {
      // Les remarques générales (liste absente, avis d'après le type) ne sont écrites qu'une fois.
      // Avec la maladie cœliaque, la remarque « contient du gluten » des autres maladies ferait doublon.
      if (s !== "coeliaque" && situations.includes("coeliaque") && /gluten/i.test(l.texte)) continue;
      const generale = /liste des ingrédients|Liste d.ingrédients absente|avis d.après le type/i.test(l.texte);
      const texte = generale ? l.texte : `${NOMS_COURTS[s] ?? s} : ${l.texte}`;
      if (vues.has(texte)) continue;
      vues.add(texte);
      if (verdict !== "v" && l.v === "v" && !generale) continue; // on garde l'essentiel : ce qui pose question
      lignes.push({ v: l.v, texte });
    }
  }
  if (res.some((x) => x.r.verdict === "?") && verdict === "v") return { verdict: "?", lignes };
  return { verdict, lignes };
}
