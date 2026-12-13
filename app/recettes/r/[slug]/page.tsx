import { notFound } from "next/navigation";
import { lecteur } from "@/lib/acces";
import { chargerBesoins } from "@/lib/profil";
import { recettesPour } from "../../../app/donnees";
import Verrou, { Bandeau } from "../../../Verrou";
import Retour from "../../Retour";
import BoutonCourses from "../../BoutonCourses";
import Quantites from "../../Quantites";
import { messagesPour } from "../../messages-sante";
import { slugRecette, versionsRecette } from "../../versions";

// Page d'une recette : quantités pour la personne, étapes, astuce, message santé.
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
  const messages = messagesPour(pathologies, choisis);
  // Retour vers la liste d'où l'on vient (même régimes actifs), sinon vers les recettes.
  const retour = depuis?.startsWith("/recettes") ? `${depuis}${regime ? `${depuis.includes("?") ? "&" : "?"}regime=${regime}` : ""}` : "/recettes";

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-6">
      {!abonne && <Bandeau />}
      <Retour href={retour} label={de || "Recettes"} />
      <h1 className="mt-2 font-titre text-3xl font-bold leading-tight">{x.titre}</h1>

      {messages.length > 0 && (
        <div className="mt-4 space-y-3">
          {messages.map((m) => (
            <p key={m.texte} className="rounded-2xl bg-sauge/10 px-4 py-3 text-base leading-relaxed">
              {m.texte}{" "}
              {m.sources.map((src, i) => (
                <a key={src.url} href={src.url} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap text-sm font-semibold text-sauge underline">
                  {m.sources.length > 1 ? `Source ${i + 1}` : src.label}
                </a>
              )).reduce<React.ReactNode[]>((acc, el, i) => (i ? [...acc, " ", el] : [el]), [])}
            </p>
          ))}
        </div>
      )}

      <Verrou actif={!abonne}>
        {total && (
          <p className="mt-4 text-sm leading-relaxed text-brun/80">
            Les quantités sont calculées pour ton besoin du jour, environ {Math.round(total / 10) * 10} kcal, séances comprises.
          </p>
        )}
        <h2 className="mt-6 font-titre text-xl font-bold">Ingrédients</h2>
        <Quantites versions={versionsRecette(x, total, repartition)} />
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
        <BoutonCourses titre={x.titre} />
      </Verrou>

      <p className="mt-12 text-sm leading-relaxed text-brun/70">
        Ces repères sont généraux, pas un avis médical. Pour tout ce qui touche à tes médicaments, demande conseil à ton médecin ou à ton pharmacien.
      </p>
    </main>
  );
}
