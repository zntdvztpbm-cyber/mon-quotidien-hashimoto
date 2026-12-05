import { redirect } from "next/navigation";
import { clientAdmin, clientSupabase } from "@/lib/supabase";
import { ACTIVITES, adapter, facteurPortion, metabolismeBase, profilComplet, type Profil } from "@/lib/besoins";
import { regimes, gGenes, recettesPour } from "../app/donnees";
import { ajouterActivite, retirerActivite } from "./actions";
import { lecteur } from "@/lib/acces";
import Verrou, { Bandeau } from "../Verrou";

async function deconnecter() {
  "use server";
  const supabase = await clientSupabase();
  await supabase.auth.signOut();
  redirect("/connexion");
}

const REPAS = [
  { label: "Petit-déjeuner", part: 0.25 },
  { label: "Déjeuner", part: 0.35 },
  { label: "Collation", part: 0.1 },
  { label: "Dîner", part: 0.3 },
];

function arrondi(n: number) {
  return Math.round(n / 10) * 10;
}

export default async function Espace({ searchParams }: { searchParams: Promise<{ regime?: string; profil?: string }> }) {
  const { email, abonne, pathologies } = await lecteur();

  // Profil (colonnes ajoutées plus tard : si elles manquent, on continue sans).
  const { data: profilBrut } = email
    ? await clientAdmin()
        .from("abonnes")
        .select("pathologies, sexe, annee_naissance, taille_cm, poids_kg, nap, regimes")
        .eq("email", email)
        .maybeSingle()
    : { data: { pathologies } };
  const profil = (profilBrut ?? null) as (Profil & { pathologies?: string[]; regimes?: string[] | null }) | null;
  const complet = profilComplet(profil);
  const base = profil ? metabolismeBase(profil) : null;

  const jour = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());
  const { data: activitesBrutes } = email
    ? await clientAdmin().from("activites").select("id, type, minutes, kcal").eq("email", email).eq("jour", jour).order("id")
    : { data: [] };
  const activites = activitesBrutes ?? [];
  const sport = activites.reduce((s, a) => s + (Number(a.kcal) || 0), 0);
  const quotidien = base && complet ? Math.round(base * Number(profil!.nap)) : null;
  const total = quotidien ? quotidien + sport : null;
  const facteur = total ? facteurPortion(total) : 1;

  const { regime, profil: profilOk } = await searchParams;
  const choisis = regime ? regime.split(",") : (profil?.regimes ?? []);
  const maladie = profil?.pathologies?.includes("coeliaque") ? "coeliaque" : profil?.pathologies?.includes("sii") ? "sii" : undefined;
  const liste = choisis.length ? recettesPour(choisis, maladie) : [];

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      {!abonne && <Bandeau />}
      <h1 className="font-titre text-3xl font-bold leading-tight">Ton plan</h1>
      {profilOk && (
        <p role="status" className="mt-4 rounded-2xl bg-sauge/15 px-5 py-4 text-lg">
          Ton profil est enregistré.
        </p>
      )}

      <section className="mt-6 rounded-2xl border border-sauge/30 bg-white px-5 py-5">
        <h2 className="font-titre text-xl font-semibold text-sauge">Tes besoins du jour</h2>
        {total ? (
          <>
            <p className="mt-2 font-titre text-4xl font-bold">
              {arrondi(total)} <span className="text-xl font-semibold">kcal</span>
            </p>
            <p className="mt-1 leading-relaxed text-brun/80">
              {arrondi(quotidien!)} kcal pour ta journée
              {sport > 0 ? ` + ${sport} kcal pour ton activité physique` : ""}. C&rsquo;est une estimation pour garder ton
              poids stable, pas un objectif à atteindre au gramme près.
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {REPAS.map((r) => (
                <li key={r.label} className="rounded-xl bg-creme px-3 py-2">
                  <span className="block font-semibold">{r.label}</span>~ {arrondi(total * r.part)} kcal
                </li>
              ))}
            </ul>

            <h3 className="mt-5 font-semibold">Ton activité physique aujourd&rsquo;hui</h3>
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
            <form action={ajouterActivite} className="mt-3 flex flex-wrap gap-2">
              <select name="type" required className="min-w-0 flex-1 rounded-xl border border-sauge/40 bg-white px-3 py-3 text-base">
                {ACTIVITES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
              <input
                name="minutes"
                inputMode="numeric"
                placeholder="min"
                required
                aria-label="Durée en minutes"
                className="w-20 rounded-xl border border-sauge/40 bg-white px-3 py-3 text-base"
              />
              <button type="submit" className="rounded-xl bg-sauge px-4 py-3 font-semibold text-white">
                Ajouter
              </button>
            </form>
            <a href="/profil" className="mt-4 inline-block text-sm text-sauge underline">
              Modifier mon profil
            </a>
          </>
        ) : (
          <>
            <p className="mt-2 leading-relaxed">
              Renseigne ta taille, ton poids, ton âge et ton activité : je calcule ce dont ton corps a besoin chaque jour
              et j&rsquo;adapte les quantités des recettes à toi.
            </p>
            <Verrou actif={!abonne}>
              <a href="/profil" className="mt-4 block rounded-full bg-sauge px-6 py-4 text-center text-lg font-semibold text-white">
                Compléter mon profil
              </a>
            </Verrou>
          </>
        )}
      </section>

      <h2 className="mt-10 font-titre text-xl font-semibold text-sauge">Tes recettes</h2>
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
              href={suivant.length ? `/espace?regime=${suivant.join(",")}` : "/espace?regime=aucun"}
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
          Les quantités sont adaptées à tes besoins (×{String(facteur).replace(".", ",")} par rapport à la recette de base).
        </p>
      )}

      {choisis.length > 0 && (
        <Verrou actif={!abonne}>
        <div className="mt-4 divide-y divide-sauge/30 border-y border-sauge/30">
          {liste.length === 0 && (
            <p className="py-4 leading-relaxed">
              Pas encore de recette qui respecte tous ces régimes à la fois. De nouvelles recettes arrivent : en
              attendant, essaie « Puis-je manger ça ? » pour composer ton repas.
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
      )}

      <h2 className="mt-12 font-titre text-xl font-semibold text-sauge">Le savais-tu ?</h2>
      <Verrou actif={!abonne}>
      <div className="mt-3 divide-y divide-sauge/30 border-y border-sauge/30">
        {gGenes.slice(0, 4).map((g) => (
          <details key={g.id} className="py-4">
            <summary className="cursor-pointer text-lg font-semibold">{g.label}</summary>
            <p className="mt-2 leading-relaxed">{g.carte}</p>
          </details>
        ))}
      </div>
      </Verrou>
      <a href="/savoir" className="mt-4 block rounded-full border border-sauge px-6 py-4 text-center text-lg font-semibold text-sauge">
        Voir toutes les cartes
      </a>

      {abonne ? (
        <form action={deconnecter} className="mt-12">
          <button type="submit" className="text-sauge underline">
            Me déconnecter
          </button>
        </form>
      ) : (
        <a href="/connexion" className="mt-12 inline-block text-sauge underline">
          Me connecter
        </a>
      )}
      <p className="mt-6 text-sm leading-relaxed text-brun/70">
        Ce contenu ne remplace pas le suivi de ton médecin. Les besoins sont estimés avec la formule de Black et al. :
        pendant une grossesse, une poussée ou un cancer, demande conseil à ton équipe soignante.
      </p>
    </main>
  );
}
