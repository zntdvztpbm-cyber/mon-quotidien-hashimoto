import { lecteur } from "@/lib/acces";
import { chargerBesoins } from "@/lib/profil";
import { adapter } from "@/lib/besoins";
import { regimes, recettesPour, type Recette } from "../app/donnees";
import Verrou, { Bandeau } from "../Verrou";
import Retour from "./Retour";
import BoutonCourses from "./BoutonCourses";
import { messagesPour } from "./messages-sante";
import Quantites, { type Version } from "./Quantites";
import { arrondirOeufs, kcalRecette, repasDeRubrique } from "../app/calories";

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
  const { profil, total, repartition } = await chargerBesoins(membre, pathologies);
  // Bulles : uniquement les régimes choisis par la personne à l'inscription ou dans son profil.
  const enregistres = (profil.regimes ?? []).filter((x) => x !== "aucun");
  const proposes = regimes.filter((x) => enregistres.includes(x.id));
  const choisis = regime ? regime.split(",").filter((x) => !enregistres.length || enregistres.includes(x)) : enregistres;
  const liste = recettesPour(choisis.length ? choisis : ["aucun"], pathologies, { prendCollation: profil.prend_collation !== false, grossesse: !!profil.grossesse, sansEquipements: profil.equipements_absents }).filter(garder);
  const messages = messagesPour(pathologies, choisis);
  // Quantités de chaque recette recalculées pour tomber sur le besoin de la personne pour ce repas.
  const NOMS = { petitDejeuner: "Petit-déjeuner", dejeuner: "Déjeuner", collation: "Collation", diner: "Dîner" } as const;
  const versions = (x: Recette): Version[] => {
    const base = kcalRecette(x.ingredients);
    if (x.base) {
      // Préparation de base : quantités fixes, calories pour 100 g et par part.
      const ingredients = arrondirOeufs(x.ingredients);
      const kcal = kcalRecette(ingredients);
      const poids = ingredients.reduce((s, i) => s + Number((i.match(/(\d+(?:,\d+)?)\s?(g|ml)\b/)?.[1] ?? "0").replace(",", ".")), 0);
      const pour100 = poids ? Math.round((kcal / poids) * 100 / 5) * 5 : 0;
      const parPart = Math.round(kcal / x.base.parts / 5) * 5;
      if (x.base.unite) {
        const n = total ? Math.max(1, Math.round((total * repartition.dejeuner * (x.base.part ?? 0.25)) / (kcal / x.base.parts))) : 1;
        return [{ label: "", kcal, ingredients, portion: `Environ ${Math.round(kcal / 10) * 10} kcal pour tout ${x.base.tout ?? "le pain"}, soit environ ${parPart} kcal par ${x.base.unite.replace(/s( à soupe)?$/, "$1").replace(/s$/, "")} (${x.base.parts} ${x.base.unite}). ${x.base.parRepas && total ? `Portion conseillée pour toi : ${x.base.parRepas.filter((r) => repartition[r] > 0).map((r, i) => { const m = Math.max(1, Math.round((total * repartition[r]) / (kcal / x.base!.parts))); return `${i ? "ou " : ""}${m} ${i ? "" : (m > 1 ? x.base!.unite : x.base!.unite!.replace(/s$/, "")) + " "}${r === "petitDejeuner" ? "au petit-déjeuner" : "en collation"}`; }).join(" ")}.` : x.base.conseil ? `Portion conseillée : ${x.base.conseil}.` : `Portion conseillée pour toi : ${n} ${n > 1 ? x.base.unite : x.base.unite.replace(/s$/, "")} par repas.`}` }];
      }
      return [{ label: "", kcal, ingredients, portion: `Environ ${Math.round(kcal / 10) * 10} kcal pour toute la pâte (${pour100} kcal pour 100 g), soit environ ${parPart} kcal de pâte par part pour ${x.base.pour} de ${x.base.parts} parts.` }];
    }
    if (x.portions) {
      // Préparation maison : toujours le même nombre de portions, chacune à la taille conseillée pour la personne.
      const p = x.portions;
      const f = total && base ? Math.min(3, Math.max(0.3, (total * (p.partJour ?? repartition.dejeuner * p.part) * p.nombre) / base)) : 1;
      const ingredients = arrondirOeufs(x.ingredients.map((i) => adapter(i, f)));
      const kcal = kcalRecette(ingredients);
      const une = Math.round(kcal / p.nombre / 5) * 5;
      return [{ label: "", kcal, ingredients, portion: p.partJour ? (p.conseil === p.nombre ? `Pour ${p.nombre} ${p.unite}, ta portion : environ ${Math.round(kcal / 10) * 10} kcal en tout.` : `Pour ${p.nombre} ${p.unite} d'environ ${une} kcal chacune. Ta portion : ${p.conseil ?? 1}, garde les autres pour plus tard.`) : `Pour ${p.nombre} ${p.unite} d'environ ${une} kcal chacun. Portion conseillée pour toi : 1 par repas.` }];
    }
    const repas = repasDeRubrique(x.rubrique);
    if (!total || !base || !repas) return [{ label: "", kcal: Math.round(base / 10) * 10, ingredients: arrondirOeufs(x.ingredients) }];
    return repas.map((r) => {
      const cible = total * (repartition[r] || 0.1);
      const f = Math.min(3, Math.max(0.4, cible / base));
      const ingredients = arrondirOeufs(x.ingredients.map((i) => adapter(i, f)));
      return { label: NOMS[r], kcal: Math.round(kcalRecette(ingredients) / 10) * 10, ingredients };
    });
  };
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
        <div className="mt-4 divide-y divide-sauge/30 border-y border-sauge/30">
          {liste.length === 0 && (
            <p className="py-4 leading-relaxed">
              Pas encore de recette ici qui respecte ta situation et tes régimes. De nouvelles recettes arrivent bientôt.
            </p>
          )}
          {liste.map((x) => (
            <details key={x.titre} className="py-4">
              <summary className="cursor-pointer text-lg font-semibold">{x.titre}</summary>
              <Quantites versions={versions(x)} />
              {x.etapes && (
                <ol className="mt-3 list-inside list-decimal space-y-1 leading-relaxed">
                  {x.etapes.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ol>
              )}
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
