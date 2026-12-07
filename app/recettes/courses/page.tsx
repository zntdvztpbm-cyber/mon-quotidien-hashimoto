import { lecteur } from "@/lib/acces";
import { chargerBesoins, } from "@/lib/profil";
import { adapter } from "@/lib/besoins";
import { recettes } from "../../app/donnees";
import Verrou, { Bandeau } from "../../Verrou";
import Retour from "../Retour";
import ListeCourses from "./ListeCourses";

export const metadata = { title: "Liste de courses – Alliée" };

export default async function Courses() {
  const { membre, abonne, pathologies } = await lecteur();
  const { facteur } = await chargerBesoins(membre, pathologies);
  // Quantités adaptées aux besoins de la personne, comme dans les recettes.
  const toutes = recettes.map((r) => ({ titre: r.titre, ingredients: r.ingredients.map((i) => adapter(i, facteur)) }));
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
