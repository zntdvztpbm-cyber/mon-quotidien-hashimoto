import { lecteur } from "@/lib/acces";
import { chargerBesoins } from "@/lib/profil";
import { adapter } from "@/lib/besoins";
import Verificateur from "../compatibilite/Verificateur";
import type { SituationId } from "../compatibilite/avis";
import { regimes, recettesPour } from "../app/donnees";
import Verrou, { Bandeau } from "../Verrou";
import Frigo from "./Frigo";
import Hydratation from "./Hydratation";
import { clientAdmin } from "@/lib/supabase";

export const metadata = { title: "Recettes – Alliée" };

const TOUTES: SituationId[] = ["coeliaque", "sii", "hashimoto", "basedow", "lupus", "polyarthrite", "diabete1", "diabete2", "sopk", "crohn", "rectocolite", "cancer"];

export default async function Recettes({ searchParams }: { searchParams: Promise<{ regime?: string }> }) {
  const { email, abonne, pathologies } = await lecteur();
  const { profil, total, facteur } = await chargerBesoins(email, pathologies);

  // Hydratation : environ 1,6 L de boissons par jour pour une femme, 2 L pour un homme (EFSA : 2 L et 2,5 L d'eau au total,
  // dont environ 20 % apportés par les aliments), plus environ 0,5 L par heure de sport (moyenne de la semaine).
  const jourParis = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());
  const { data: eau } = email
    ? await clientAdmin().from("hydratation").select("ml").eq("email", email).eq("jour", jourParis).maybeSingle()
    : { data: null };
  const eauBue = Number(eau?.ml) || 0;
  const minutesSport = profil.sport_seances && profil.sport_minutes ? (profil.sport_seances * profil.sport_minutes) / 7 : 0;
  const objectifEau = Math.round(((profil.sexe === "homme" ? 2000 : 1600) + (minutesSport / 60) * 500) / 100) * 100;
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

      <div className="mt-10">
        <Verrou actif={!abonne}>
          <Hydratation initial={eauBue} objectif={objectifEau} actif={abonne} />
        </Verrou>
        <p className="mt-2 text-xs leading-relaxed text-brun/70">
          Objectif estimé d&rsquo;après les repères européens (EFSA), en tenant compte de ton sport. Si ton médecin t&rsquo;a
          demandé de limiter ce que tu bois, suis ses consignes.
        </p>
      </div>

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
