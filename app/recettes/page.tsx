import { lecteur } from "@/lib/acces";
import { chargerBesoins } from "@/lib/profil";
import { ACTIVITES, adapter } from "@/lib/besoins";
import Verificateur from "../compatibilite/Verificateur";
import type { SituationId } from "../compatibilite/avis";
import { regimes, recettesPour } from "../app/donnees";
import { ajouterActivite, retirerActivite } from "../espace/actions";
import Verrou, { Bandeau } from "../Verrou";
import Frigo from "./Frigo";

export const metadata = { title: "Recettes – Alliée" };

const TOUTES: SituationId[] = ["coeliaque", "sii", "hashimoto", "basedow", "lupus", "polyarthrite", "diabete1", "diabete2", "sopk", "crohn", "rectocolite", "cancer"];

export default async function Recettes({ searchParams }: { searchParams: Promise<{ regime?: string }> }) {
  const { email, abonne, pathologies } = await lecteur();
  const { profil, activites, total, facteur } = await chargerBesoins(email, pathologies);
  const disponibles = TOUTES.filter((id) => pathologies.includes(id));

  const { regime } = await searchParams;
  const choisis = regime ? regime.split(",") : (profil.regimes ?? []);
  const maladie = pathologies.includes("coeliaque") ? "coeliaque" : pathologies.includes("sii") ? "sii" : undefined;
  const liste = recettesPour(choisis, maladie);

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      {!abonne && <Bandeau />}
      <h1 className="font-titre text-3xl font-bold leading-tight">Recettes</h1>

      <section className="mt-6">
        <h2 className="font-titre text-xl font-semibold text-sauge">Puis-je manger ça ?</h2>
        <Verrou actif={!abonne}>
          <Verificateur disponibles={disponibles.length ? disponibles : ["hashimoto"]} />
        </Verrou>
      </section>

      <section className="mt-10">
        <h2 className="font-titre text-xl font-semibold text-sauge">Que manger avec ce que j&rsquo;ai ?</h2>
        <Verrou actif={!abonne}>
          <Frigo situations={disponibles.length ? disponibles : ["hashimoto"]} regimes={choisis} facteur={facteur} />
        </Verrou>
      </section>

      <section className="mt-10 rounded-2xl border border-sauge/30 bg-white px-5 py-5">
        <h2 className="font-titre text-xl font-semibold text-sauge">Une activité en plus aujourd&rsquo;hui ?</h2>
        <p className="mt-1 text-sm leading-relaxed text-brun/70">Ton sport habituel est déjà compté dans ton profil. Ajoute ici seulement ce que tu as fait en plus aujourd&rsquo;hui (une longue marche, une séance supplémentaire…).</p>
        {activites.length > 0 && (
          <ul className="mt-2 divide-y divide-sauge/20">
            {activites.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-2">
                <span>
                  {ACTIVITES.find((x) => x.id === a.type)?.label ?? a.type}, {a.minutes} min
                  <span className="text-sm text-brun/70"> ({a.kcal} kcal)</span>
                </span>
                <form action={retirerActivite}>
                  <input type="hidden" name="id" value={a.id} />
                  <button type="submit" className="text-sm text-sauge underline">
                    Retirer
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <Verrou actif={!abonne}>
          <form action={ajouterActivite} className="mt-3 flex flex-wrap gap-2">
            <select name="type" required className="min-w-0 flex-1 rounded-xl border border-sauge/40 bg-white px-3 py-3 text-base">
              {ACTIVITES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
            <input name="minutes" inputMode="numeric" placeholder="min" required aria-label="Durée en minutes" className="w-20 rounded-xl border border-sauge/40 bg-white px-3 py-3 text-base" />
            <button type="submit" className="rounded-xl bg-sauge px-4 py-3 font-semibold text-white">
              Ajouter
            </button>
          </form>
        </Verrou>
      </section>

      <section className="mt-10">
        <h2 className="font-titre text-xl font-semibold text-sauge">Tes recettes</h2>
        <p className="mt-2 leading-relaxed">
          {choisis.length ? "Les recettes qui respectent tous tes régimes :" : "Choisis ton régime : tu ne verras que les recettes qui te concernent."}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {regimes.map((r) => {
            const actif = choisis.includes(r.id);
            const suivant = r.id === "aucun" ? ["aucun"] : actif ? choisis.filter((c) => c !== r.id) : [...choisis.filter((c) => c !== "aucun"), r.id];
            return (
              <a
                key={r.id}
                href={`/recettes?regime=${suivant.length ? suivant.join(",") : "aucun"}`}
                aria-pressed={actif}
                className={`rounded-full border border-sauge px-4 py-2 ${actif ? "bg-sauge text-white" : "text-sauge"}`}
              >
                {r.label}
              </a>
            );
          })}
        </div>
        {facteur !== 1 && liste.length > 0 && (
          <p className="mt-3 text-sm leading-relaxed text-brun/80">
            Les quantités sont adaptées à tes besoins du jour{total ? ` (${Math.round(total / 10) * 10} kcal)` : ""} : ×{String(facteur).replace(".", ",")} par rapport à la recette de base.
          </p>
        )}

        <Verrou actif={!abonne}>
          <div className="mt-4 divide-y divide-sauge/30 border-y border-sauge/30">
            {liste.length === 0 && (
              <p className="py-4 leading-relaxed">
                Pas encore de recette qui respecte tous ces régimes à la fois. De nouvelles recettes arrivent : en
                attendant, vérifie tes aliments ci-dessus pour composer ton repas.
              </p>
            )}
            {liste.map((r) => (
              <details key={r.titre} className="py-4">
                <summary className="cursor-pointer text-lg font-semibold">{r.titre}</summary>
                <ul className="mt-2 list-inside list-disc leading-relaxed">
                  {r.ingredients.map((i) => (
                    <li key={i}>{adapter(i, facteur)}</li>
                  ))}
                </ul>
                <p className="mt-3 leading-relaxed">
                  <span className="font-semibold">Pourquoi cette association : </span>
                  {r.astuce}
                </p>
              </details>
            ))}
          </div>
        </Verrou>
      </section>

      <p className="mt-12 text-sm leading-relaxed text-brun/70">
        Ces repères sont généraux, pas un avis médical. Les produits industriels changent de recette : lis toujours
        l&rsquo;étiquette. Pour la maladie cœliaque, la contamination croisée peut suffire à te rendre malade. Pour tout ce
        qui touche à tes médicaments, demande conseil à ton médecin ou à ton pharmacien.
      </p>
    </main>
  );
}
