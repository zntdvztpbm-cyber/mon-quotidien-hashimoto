import { notFound } from "next/navigation";
import { lecteur } from "@/lib/acces";
import { chargerBesoins } from "@/lib/profil";
import { recettesPour, estDans } from "../../app/donnees";
import { trouverRubrique } from "../rubriques";
import Tuiles from "../Tuiles";
import Retour from "../Retour";

export default async function PageRubrique({ params }: { params: Promise<{ rubrique: string }> }) {
  const { rubrique } = await params;
  const r = trouverRubrique(rubrique);
  if (!r) notFound();
  const { membre, pathologies } = await lecteur();
  const { profil } = await chargerBesoins(membre, pathologies);
  const enregistres = (profil.regimes ?? []).filter((x) => x !== "aucun");
  const liste = recettesPour(enregistres.length ? enregistres : ["aucun"], pathologies, { prendCollation: profil.prend_collation !== false, grossesse: !!profil.grossesse, sansEquipements: profil.equipements_absents }).filter((x) => estDans(x, r.id));
  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-6">
      <Retour href="/recettes" label="Recettes" />
      <h1 className="mt-2 font-titre text-3xl font-bold leading-tight">{r.label}</h1>
      <Tuiles items={r.sous.map((s) => ({ href: `/recettes/${r.id}/${s.id}`, label: s.label, accroche: s.accroche, nombre: liste.filter((x) => estDans(x, r.id, s.id)).length }))} />
    </main>
  );
}
