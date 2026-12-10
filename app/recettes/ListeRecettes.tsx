import { lecteur } from "@/lib/acces";
import { chargerBesoins } from "@/lib/profil";
import { adapter } from "@/lib/besoins";
import { regimes, recettesPour, type Recette } from "../app/donnees";
import Verrou, { Bandeau } from "../Verrou";
import Retour from "./Retour";
import BoutonCourses from "./BoutonCourses";
import { messagesPour } from "./messages-sante";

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
  const { profil, total, facteur } = await chargerBesoins(membre, pathologies);
  // Bulles : uniquement les régimes choisis par la personne à l'inscription ou dans son profil.
  const enregistres = (profil.regimes ?? []).filter((x) => x !== "aucun");
  const proposes = regimes.filter((x) => enregistres.includes(x.id));
  const choisis = regime ? regime.split(",").filter((x) => !enregistres.length || enregistres.includes(x)) : enregistres;
  const liste = recettesPour(choisis.length ? choisis : ["aucun"], pathologies).filter(garder);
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
              {x.astuce && (
                <p className="mt-3 leading-relaxed">
                  <span className="font-semibold">Pourquoi cette association : </span>
                  {x.astuce}
                </p>
              )}
              <BoutonCourses titre={x.titre} />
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
