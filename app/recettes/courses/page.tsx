import { lecteur } from "@/lib/acces";
import { chargerBesoins, } from "@/lib/profil";
import { adapter } from "@/lib/besoins";
import { recettesPour } from "../../app/donnees";
import { kcalRecette, repasDeRubrique } from "../../app/calories";
import Verrou, { Bandeau } from "../../Verrou";
import Retour from "../Retour";
import ListeCourses from "./ListeCourses";

export const metadata = { title: "Liste de courses – Alliée" };

export default async function Courses() {
  const { membre, abonne, pathologies } = await lecteur();
  const { profil, total, repartition } = await chargerBesoins(membre, pathologies);
  // Les recettes telles que la personne les voit (adaptées à ses régimes, quelle que soit la combinaison de bulles
  // active quand elle les a ajoutées), avec les quantités adaptées à ses besoins.
  const enregistres = (profil.regimes ?? []).filter((x) => x !== "aucun").slice(0, 6);
  const combinaisons = Array.from({ length: 2 ** enregistres.length }, (_, n) => enregistres.filter((_, i) => n & (1 << i)));
  const parTitre = new Map<string, { ingredients: string[]; rubrique: string }>();
  for (const c of combinaisons) for (const r of recettesPour(c.length ? c : ["aucun"], pathologies)) if (!parTitre.has(r.titre)) parTitre.set(r.titre, r);
  // Quantités comme dans la recette : pour les repas, celles du déjeuner.
  const facteurDe = (ingredients: string[], rubrique: string) => {
    const base = kcalRecette(ingredients);
    const repas = repasDeRubrique(rubrique);
    if (!total || !base || !repas) return 1;
    return Math.min(3, Math.max(0.4, (total * (repartition[repas[0]] || 0.1)) / base));
  };
  const toutes = [...parTitre].map(([titre, r]) => ({ titre, ingredients: r.ingredients.map((i) => adapter(i, facteurDe(r.ingredients, r.rubrique))) }));
  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-6">
      {!abonne && <Bandeau />}
      <Retour href="/recettes" label="Recettes" />
      <h1 className="mt-2 font-titre text-3xl font-bold leading-tight">Liste de courses</h1>
      <Verrou actif={!abonne}>
        <ListeCourses recettes={toutes} />
      </Verrou>
    </main>
  );
}
