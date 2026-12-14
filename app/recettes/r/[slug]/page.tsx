import { notFound } from "next/navigation";
import { lecteur } from "@/lib/acces";
import { chargerBesoins } from "@/lib/profil";
import { recettesPour } from "../../../app/donnees";
import Verrou, { Bandeau } from "../../../Verrou";
import Retour from "../../Retour";
import BoutonCourses from "../../BoutonCourses";
import Quantites from "../../Quantites";
import { slugRecette, versionsRecette } from "../../versions";

// Page d'une recette : quantités pour la personne, étapes, astuce (les messages santé restent sur la liste).
export default async function PageRecette({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ depuis?: string; de?: string; regime?: string }>;
}) {
  const { slug } = await params;
  const { depuis, de, regime } = await searchParams;
  const { membre, abonne, pathologies } = await lecteur();
  const { profil, total, repartition } = await chargerBesoins(membre, pathologies);
  const enregistres = (profil.regimes ?? []).filter((x) => x !== "aucun");
  const choisis = regime ? regime.split(",").filter((x) => !enregistres.length || enregistres.includes(x)) : enregistres;
  const options = { prendCollation: profil.prend_collation !== false, grossesse: !!profil.grossesse, sansEquipements: profil.equipements_absents };
  // La version adaptée aux régimes choisis ; à défaut (lien partagé, régime retiré), celle de ses régimes enregistrés.
  const x =
    recettesPour(choisis.length ? choisis : ["aucun"], pathologies, options).find((r) => slugRecette(r.titre) === slug) ??
    recettesPour(enregistres.length ? enregistres : ["aucun"], pathologies, options).find((r) => slugRecette(r.titre) === slug);
  if (!x) notFound();
  // Retour vers la liste d'où l'on vient (même régimes actifs), sinon vers les recettes.
  const retour = depuis?.startsWith("/recettes") ? `${depuis}${regime ? `${depuis.includes("?") ? "&" : "?"}regime=${regime}` : ""}` : "/recettes";

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-6">
      {!abonne && <Bandeau />}
      <Retour href={retour} label={de || "Recettes"} />
      <h1 className="mt-2 font-titre text-3xl font-bold leading-tight">{x.titre}</h1>

      <Verrou actif={!abonne}>
        {total && (
          <p className="mt-4 text-sm leading-relaxed text-brun/80">
            Les quantités sont calculées pour ton besoin du jour, environ {Math.round(total / 10) * 10} kcal, séances comprises.
          </p>
        )}
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:items-start lg:gap-10">
        <div className="lg:sticky lg:top-6 lg:rounded-2xl lg:bg-white lg:p-6 lg:pt-1">
        <h2 className="mt-6 font-titre text-xl font-bold">Ingrédients</h2>
        <Quantites versions={versionsRecette(x, total, repartition)} />
        </div>
        <div>
        {x.etapes && (
          <>
            <h2 className="mt-6 font-titre text-xl font-bold">Préparation</h2>
            <ol className="mt-3 list-outside list-decimal space-y-3 pl-5 leading-relaxed">
              {x.etapes.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ol>
          </>
        )}
        {x.astuce && (
          <p className="mt-6 rounded-2xl bg-creme px-4 py-3 leading-relaxed">
            <span className="font-semibold">Astuce : </span>
            {x.astuce}
          </p>
        )}
        {(x.astucesMaladie ?? [])
          .filter((a) => pathologies.includes(a.maladie) && (!a.si || x.ingredients.some((i) => new RegExp(a.si!).test(i))))
          .map((a) => (
            <p key={a.maladie} className="mt-3 rounded-2xl bg-sauge/10 px-4 py-3 leading-relaxed">
              {a.texte}{" "}
              {a.sources.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap text-sm font-semibold text-sauge underline">
                  {s.label}
                </a>
              ))}
            </p>
          ))}
        <BoutonCourses titre={x.titre} />
        </div>
        </div>
      </Verrou>

      <p className="mt-12 text-sm leading-relaxed text-brun/70">
        Ces repères sont généraux, pas un avis médical. Pour tout ce qui touche à tes médicaments, demande conseil à ton médecin ou à ton pharmacien.
      </p>
    </main>
  );
}
