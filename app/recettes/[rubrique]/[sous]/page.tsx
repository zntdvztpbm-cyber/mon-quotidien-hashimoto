import { notFound } from "next/navigation";
import { lecteur } from "@/lib/acces";
import { chargerBesoins } from "@/lib/profil";
import { recettesPour } from "../../../app/donnees";
import { ordreSaisons, trouverRubrique } from "../../rubriques";
import ListeRecettes from "../../ListeRecettes";
import Tuiles from "../../Tuiles";
import Retour from "../../Retour";

export default async function PageSousRubrique({ params, searchParams }: { params: Promise<{ rubrique: string; sous: string }>; searchParams: Promise<{ regime?: string }> }) {
  const { rubrique, sous } = await params;
  const r = trouverRubrique(rubrique);
  const s = r?.sous.find((x) => x.id === sous);
  if (!r || !s) notFound();

  // Sous-rubrique qui se divise encore (ex. Cuisine du monde) : une page avec ses propres rubriques.
  if (s.sous) {
    const { membre, pathologies } = await lecteur();
    const { profil } = await chargerBesoins(membre, pathologies);
    const enregistres = (profil.regimes ?? []).filter((x) => x !== "aucun");
    const liste = recettesPour(enregistres.length ? enregistres : ["aucun"], pathologies, { prendCollation: profil.prend_collation !== false, grossesse: !!profil.grossesse, sansEquipements: profil.equipements_absents }).filter((x) => x.rubrique === r.id && x.sous === s.id);
    return (
      <main className="mx-auto max-w-xl px-6 pb-16 pt-6">
        <Retour href={`/recettes/${r.id}`} label={r.label} />
        <h1 className="mt-2 font-titre text-3xl font-bold leading-tight">{s.label}</h1>
        <Tuiles items={(s.id === "de-saison" ? ordreSaisons(s.sous) : s.sous).map((d) => ({ href: `/recettes/${r.id}/${s.id}/${d.id}`, label: d.label, accroche: d.accroche, nombre: liste.filter((x) => x.detail === d.id).length }))} />
      </main>
    );
  }

  const { regime } = await searchParams;
  return (
    <ListeRecettes
      titre={s.label}
      retour={{ href: `/recettes/${r.id}`, label: r.label }}
      ici={`/recettes/${r.id}/${s.id}`}
      garder={(x) => x.rubrique === r.id && x.sous === s.id}
      regime={regime}
    />
  );
}
