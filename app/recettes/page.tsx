import { lecteur } from "@/lib/acces";
import { chargerBesoins } from "@/lib/profil";
import Verificateur from "../compatibilite/Verificateur";
import type { SituationId } from "../compatibilite/avis";
import { recettesPour } from "../app/donnees";
import { RUBRIQUES } from "./rubriques";
import Tuiles from "./Tuiles";
import Verrou, { Bandeau } from "../Verrou";
import Frigo from "./Frigo";

export const metadata = { title: "Recettes – Alliée" };

const TOUTES: SituationId[] = ["coeliaque", "sii", "hashimoto", "basedow", "lupus", "polyarthrite", "diabete1", "diabete2", "sopk", "crohn", "rectocolite", "cancer"];

export default async function Recettes() {
  const { membre, abonne, pathologies } = await lecteur();
  const { profil, facteur } = await chargerBesoins(membre, pathologies);

  const disponibles = TOUTES.filter((id) => pathologies.includes(id));

  const enregistres = (profil.regimes ?? []).filter((r) => r !== "aucun");
  // Recettes compatibles avec la situation et les régimes enregistrés (nombre affiché sous chaque rubrique).
  const toutes = recettesPour(enregistres.length ? enregistres : ["aucun"], pathologies);

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      {!abonne && <Bandeau />}
      <h1 className="font-titre text-3xl font-bold leading-tight">Recettes</h1>

      <section className="mt-6">
        <h2 className="font-titre text-xl font-semibold text-sauge">Puis-je manger ça ?</h2>
        <Verrou actif={!abonne}>
          <Verificateur disponibles={disponibles.length ? disponibles : ["hashimoto"]} regimes={enregistres} />
        </Verrou>
      </section>

      <section className="mt-10">
        <h2 className="font-titre text-xl font-semibold text-sauge">Que manger avec ce que j&rsquo;ai ?</h2>
        <Verrou actif={!abonne}>
          <Frigo situations={disponibles.length ? disponibles : ["hashimoto"]} regimes={enregistres} facteur={facteur} />
        </Verrou>
      </section>


      <section className="mt-10">
        <h2 className="font-titre text-xl font-semibold text-sauge">Mes recettes</h2>
        <Tuiles
          items={RUBRIQUES.map((r) => ({ href: `/recettes/${r.id}`, label: r.label, nombre: toutes.filter((x) => x.rubrique === r.id).length }))}
        />
      </section>

      <p className="mt-12 text-sm leading-relaxed text-brun/70">
        Ces repères sont généraux, pas un avis médical. Les produits industriels changent de recette : lis toujours
        l&rsquo;étiquette. Pour la maladie cœliaque, la contamination croisée peut suffire à te rendre malade. Pour tout ce
        qui touche à tes médicaments, demande conseil à ton médecin ou à ton pharmacien.
      </p>
    </main>
  );
}
