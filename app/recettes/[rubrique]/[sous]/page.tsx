import { notFound } from "next/navigation";
import { lecteur } from "@/lib/acces";
import { chargerBesoins } from "@/lib/profil";
import { adapter } from "@/lib/besoins";
import { regimes, recettesPour } from "../../../app/donnees";
import Verrou, { Bandeau } from "../../../Verrou";
import { trouverRubrique } from "../../rubriques";
import Retour from "../../Retour";

export default async function PageSousRubrique({ params, searchParams }: { params: Promise<{ rubrique: string; sous: string }>; searchParams: Promise<{ regime?: string }> }) {
  const { rubrique, sous } = await params;
  const r = trouverRubrique(rubrique);
  const s = r?.sous.find((x) => x.id === sous);
  if (!r || !s) notFound();
  const { membre, abonne, pathologies } = await lecteur();
  const { profil, total, facteur } = await chargerBesoins(membre, pathologies);
  const { regime } = await searchParams;
  // Bulles : uniquement les régimes choisis par la personne à l'inscription ou dans son profil.
  const enregistres = (profil.regimes ?? []).filter((x) => x !== "aucun");
  const proposes = regimes.filter((x) => enregistres.includes(x.id));
  const choisis = regime ? regime.split(",").filter((x) => !enregistres.length || enregistres.includes(x)) : enregistres;
  const liste = recettesPour(choisis.length ? choisis : ["aucun"], pathologies).filter((x) => x.rubrique === r.id && x.sous === s.id);
  const ici = `/recettes/${r.id}/${s.id}`;

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-6">
      {!abonne && <Bandeau />}
      <Retour href={`/recettes/${r.id}`} label={r.label} />
      <h1 className="mt-2 font-titre text-3xl font-bold leading-tight">{s.label}</h1>

      {proposes.length > 0 && (
        <>
          <p className="mt-3 leading-relaxed">Les recettes qui respectent tes régimes. Touche un régime pour l&rsquo;activer ou le retirer.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {proposes.map((x) => {
              const actif = choisis.includes(x.id);
              const suivant = actif ? choisis.filter((c) => c !== x.id) : [...choisis.filter((c) => c !== "aucun"), x.id];
              return (
                <a
                  key={x.id}
                  href={`${ici}?regime=${suivant.length ? suivant.join(",") : "aucun"}`}
                  aria-pressed={actif}
                  className={`rounded-full border border-sauge px-4 py-2 ${actif ? "bg-sauge text-white" : "text-sauge"}`}
                >
                  {x.label}
                </a>
              );
            })}
          </div>
        </>
      )}
      {facteur !== 1 && liste.length > 0 && (
        <p className="mt-3 text-sm leading-relaxed text-brun/80">
          Les quantités sont adaptées à tes besoins du jour{total ? ` (${Math.round(total / 10) * 10} kcal)` : ""} : ×{String(facteur).replace(".", ",")} par rapport à la recette de base.
        </p>
      )}

      <Verrou actif={!abonne}>
        <div className="mt-4 divide-y divide-sauge/30 border-y border-sauge/30">
          {liste.length === 0 && (
            <p className="py-4 leading-relaxed">
              Pas encore de recette ici qui respecte ta situation et tes régimes. De nouvelles recettes arrivent bientôt.
            </p>
          )}
          {liste.map((x) => (
            <details key={x.titre} className="py-4">
              <summary className="cursor-pointer text-lg font-semibold">{x.titre}</summary>
              <ul className="mt-2 list-inside list-disc leading-relaxed">
                {x.ingredients.map((i) => (
                  <li key={i}>{adapter(i, facteur)}</li>
                ))}
              </ul>
              <p className="mt-3 leading-relaxed">
                <span className="font-semibold">Pourquoi cette association : </span>
                {x.astuce}
              </p>
            </details>
          ))}
        </div>
      </Verrou>

      <p className="mt-12 text-sm leading-relaxed text-brun/70">
        Ces repères sont généraux, pas un avis médical. Pour tout ce qui touche à tes médicaments, demande conseil à ton médecin ou à ton pharmacien.
      </p>
    </main>
  );
}
