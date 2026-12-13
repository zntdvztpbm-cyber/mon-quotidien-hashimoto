import { adapter, type Repartition } from "@/lib/besoins";
import type { Recette } from "../app/donnees";
import type { Version } from "./Quantites";
import { arrondirOeufs, kcalRecette, repasDeRubrique } from "../app/calories";

// Adresse d'une recette : son titre en minuscules, sans accents ni ponctuation.
export function slugRecette(titre: string): string {
  return titre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// Quantités de chaque recette recalculées pour tomber sur le besoin de la personne pour ce repas.
const NOMS = { petitDejeuner: "Petit-déjeuner", dejeuner: "Déjeuner", collation: "Collation", diner: "Dîner" } as const;
export function versionsRecette(x: Recette, total: number | null, repartition: Repartition): Version[] {
  const base = kcalRecette(x.ingredients);
  if (x.base) {
    // Préparation de base : quantités fixes, calories pour 100 g et par part.
    const ingredients = arrondirOeufs(x.ingredients);
    const kcal = kcalRecette(ingredients);
    const poids = ingredients.reduce((s, i) => s + Number((i.match(/(\d+(?:,\d+)?)\s?(g|ml)\b/)?.[1] ?? "0").replace(",", ".")), 0);
    const pour100 = poids ? Math.round((kcal / poids) * 100 / 5) * 5 : 0;
    const parPart = Math.round(kcal / x.base.parts / 5) * 5;
    if (x.base.unite) {
      const n = total ? Math.max(1, Math.round((total * repartition.dejeuner * (x.base.part ?? 0.25)) / (kcal / x.base.parts))) : 1;
      return [{ label: "", kcal, ingredients, portion: `Environ ${Math.round(kcal / 10) * 10} kcal pour tout ${x.base.tout ?? "le pain"}, soit environ ${parPart} kcal par ${x.base.unite.replace(/s( à soupe)?$/, "$1").replace(/s$/, "")} (${x.base.parts} ${x.base.unite}). ${x.base.parRepas && total ? `Portion conseillée pour toi : ${x.base.parRepas.filter((r) => repartition[r] > 0).map((r, i) => { const m = Math.max(1, Math.round((total * repartition[r]) / (kcal / x.base!.parts))); return `${i ? "ou " : ""}${m} ${i ? "" : (m > 1 ? x.base!.unite : x.base!.unite!.replace(/s$/, "")) + " "}${r === "petitDejeuner" ? "au petit-déjeuner" : "en collation"}`; }).join(" ")}.` : x.base.conseil ? `Portion conseillée : ${x.base.conseil}.` : `Portion conseillée pour toi : ${n} ${n > 1 ? x.base.unite : x.base.unite.replace(/s$/, "")} par repas.`}` }];
    }
    return [{ label: "", kcal, ingredients, portion: `Environ ${Math.round(kcal / 10) * 10} kcal pour toute la pâte (${pour100} kcal pour 100 g), soit environ ${parPart} kcal de pâte par part pour ${x.base.pour} de ${x.base.parts} parts.` }];
  }
  if (x.portions) {
    // Préparation maison : toujours le même nombre de portions, chacune à la taille conseillée pour la personne.
    const p = x.portions;
    const f = total && base ? Math.min(3, Math.max(0.3, (total * (p.partJour ?? repartition.dejeuner * p.part) * p.nombre) / base)) : 1;
    const ingredients = arrondirOeufs(x.ingredients.map((i) => adapter(i, f)));
    const kcal = kcalRecette(ingredients);
    const une = Math.round(kcal / p.nombre / 5) * 5;
    return [{ label: "", kcal, ingredients, portion: p.partJour ? (p.conseil === p.nombre ? `Pour ${p.nombre} ${p.unite}, ta portion : environ ${Math.round(kcal / 10) * 10} kcal en tout.` : `Pour ${p.nombre} ${p.unite} d'environ ${une} kcal chacune. Ta portion : ${p.conseil ?? 1}, garde les autres pour plus tard.`) : `Pour ${p.nombre} ${p.unite} d'environ ${une} kcal chacun. Portion conseillée pour toi : 1 par repas.` }];
  }
  const repas = repasDeRubrique(x.rubrique);
  if (!total || !base || !repas) return [{ label: "", kcal: Math.round(base / 10) * 10, ingredients: arrondirOeufs(x.ingredients) }];
  return repas.map((r) => {
    const cible = total * (repartition[r] || 0.1);
    const f = Math.min(3, Math.max(0.4, cible / base));
    const ingredients = arrondirOeufs(x.ingredients.map((i) => adapter(i, f)));
    return { label: NOMS[r], kcal: Math.round(kcalRecette(ingredients) / 10) * 10, ingredients };
  });
}
