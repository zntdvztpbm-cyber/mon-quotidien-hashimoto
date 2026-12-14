import { lecteur } from "@/lib/acces";
import { chargerBesoins } from "@/lib/profil";
import { regimes, recettesPour, type Recette } from "../app/donnees";
import Verrou, { Bandeau } from "../Verrou";
import Retour from "./Retour";
import Link from "next/link";
import { messagesPour } from "./messages-sante";
import { slugRecette } from "./versions";

// Page d'une liste de recettes (sous-rubrique ou sous-sous-rubrique) : régimes, quantités adaptées, recettes.
export default async function ListeRecettes({
  titre,
  retour,
  ici,
  garder,
  regime,
  entete,
}: {
  titre: string;
  retour: { href: string; label: string };
  ici: string;
  garder: (r: Recette) => boolean;
  regime?: string;
  entete?: React.ReactNode;
}) {
  const { membre, abonne, pathologies } = await lecteur();
  const { profil, total } = await chargerBesoins(membre, pathologies);
  // Bulles : uniquement les régimes choisis par la personne à l'inscription ou dans son profil.
  const enregistres = (profil.regimes ?? []).filter((x) => x !== "aucun");
  const proposes = regimes.filter((x) => enregistres.includes(x.id));
  const choisis = regime ? regime.split(",").filter((x) => !enregistres.length || enregistres.includes(x)) : enregistres;
  const liste = recettesPour(choisis.length ? choisis : ["aucun"], pathologies, { prendCollation: profil.prend_collation !== false, grossesse: !!profil.grossesse, sansEquipements: profil.equipements_absents }).filter(garder);
  const messages = messagesPour(pathologies, choisis);
  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-6">
      {!abonne && <Bandeau />}
      <Retour href={retour.href} label={retour.label} />
      <h1 className="mt-2 font-titre text-3xl font-bold leading-tight">{titre}</h1>
      {entete}

      {proposes.length > 0 && (
        <>
          <p className="mt-3 leading-relaxed">Tes recettes suivent tes régimes. Touche un régime pour l&rsquo;activer ou le retirer.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {proposes.map((x) => {
              const actif = choisis.includes(x.id);
              const suivant = actif ? choisis.filter((c) => c !== x.id) : [...choisis.filter((c) => c !== "aucun"), x.id];
              return (
                <a
                  key={x.id}
                  href={`${ici}${ici.includes("?") ? "&" : "?"}regime=${suivant.length ? suivant.join(",") : "aucun"}`}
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
      {total && liste.length > 0 && (
        <p className="mt-3 text-sm leading-relaxed text-brun/80">
          Les quantités sont calculées pour ton besoin du jour, environ {Math.round(total / 10) * 10} kcal, séances comprises.
        </p>
      )}

      <Verrou actif={!abonne}>
        <div className="mt-4 divide-y divide-sauge/30 border-y border-sauge/30 md:grid md:grid-cols-2 md:gap-4 md:divide-y-0 md:border-y-0 lg:grid-cols-3">
          {liste.length === 0 && (
            <p className="py-4 leading-relaxed">
              Pas encore de recette ici qui respecte ta situation et tes régimes. De nouvelles recettes arrivent bientôt.
            </p>
          )}
          {liste.map((x) => {
            const params = new URLSearchParams({ depuis: ici, de: titre });
            if (regime) params.set("regime", regime);
            return (
              <Link key={x.titre} prefetch={true} href={`/recettes/r/${slugRecette(x.titre)}?${params}`} className="flex min-h-[56px] items-center justify-between gap-3 py-4 md:rounded-2xl md:border md:border-sauge/30 md:bg-white md:px-5">
                <span className="text-lg font-semibold leading-snug">{x.titre}</span>
                <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-sauge" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            );
          })}
        </div>
      </Verrou>

      <p className="mt-12 text-sm leading-relaxed text-brun/70">
        Ces repères sont généraux, pas un avis médical. Pour tout ce qui touche à tes médicaments, demande conseil à ton médecin ou à ton pharmacien.
      </p>
    </main>
  );
}
