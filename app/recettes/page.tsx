import { lecteur } from "@/lib/acces";
import { chargerBesoins } from "@/lib/profil";
import Verificateur from "../compatibilite/Verificateur";
import type { SituationId } from "../compatibilite/avis";
import { recettesPour, estDans } from "../app/donnees";
import { RUBRIQUES } from "./rubriques";
import Tuiles from "./Tuiles";
import CycleRecettes from "./Cycle";
import LienCourses from "./LienCourses";
import { phaseDuJour } from "./phases";
import { clientAdmin } from "@/lib/supabase";
import Verrou, { Bandeau } from "../Verrou";
import Frigo from "./Frigo";

export const metadata = { title: "Recettes – Alliée" };

const TOUTES: SituationId[] = ["coeliaque", "sii", "hashimoto", "basedow", "lupus", "polyarthrite", "psoriasis", "rhumatisme-psoriasique", "diabete1", "diabete2", "sopk", "crohn", "rectocolite"];

export default async function Recettes() {
  const { membre, abonne, pathologies } = await lecteur();
  const { profil, facteur } = await chargerBesoins(membre, pathologies);

  const disponibles = TOUTES.filter((id) => pathologies.includes(id));

  const enregistres = (profil.regimes ?? []).filter((r) => r !== "aucun");

  // « Selon ton cycle » : masqué pour les hommes ; la phase du moment vient des règles notées dans le journal.
  const montrerCycle = (profil as { sexe?: string | null }).sexe !== "homme";
  let actuelle = null;
  if (montrerCycle && membre) {
    const base = clientAdmin();
    const [{ data: regles }, { data: ab }] = await Promise.all([
      base.from("cycle").select("jour").eq("email", membre).eq("regles", true).order("jour", { ascending: false }).limit(15),
      base.from("abonnes").select("duree_cycle").eq("email", membre).maybeSingle(),
    ]);
    // Premier jour des dernières règles : on remonte tant que les jours se suivent.
    const jours = (regles ?? []).map((r) => r.jour as string);
    let debut = jours[0] ?? null;
    for (let i = 1; i < jours.length; i++) {
      const ecart = (new Date(jours[i - 1]).getTime() - new Date(jours[i]).getTime()) / 86400000;
      if (ecart > 1.5) break;
      debut = jours[i];
    }
    actuelle = phaseDuJour(debut, Number(ab?.duree_cycle) || 28);
  }
  // Recettes compatibles avec la situation et les régimes enregistrés (nombre affiché sous chaque rubrique).
  const toutes = recettesPour(enregistres.length ? enregistres : ["aucun"], pathologies, { prendCollation: profil.prend_collation !== false, grossesse: !!profil.grossesse, sansEquipements: profil.equipements_absents });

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
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-titre text-xl font-semibold text-sauge">Mes recettes</h2>
          <LienCourses />
        </div>
        {montrerCycle && <CycleRecettes actuelle={actuelle} />}
        <Tuiles
          items={RUBRIQUES.filter((r) => r.id !== "collations" || profil.prend_collation !== false).map((r) => ({ href: `/recettes/${r.id}`, label: r.label, accroche: r.accroche, nombre: toutes.filter((x) => estDans(x, r.id)).length }))}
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
