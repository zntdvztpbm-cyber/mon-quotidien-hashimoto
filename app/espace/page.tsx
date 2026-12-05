import { redirect } from "next/navigation";
import { clientAdmin, clientSupabase } from "@/lib/supabase";
import { regimes, gGenes, recettes } from "../app/donnees";

async function deconnecter() {
  "use server";
  const supabase = await clientSupabase();
  await supabase.auth.signOut();
  redirect("/connexion");
}

export default async function Espace({ searchParams }: { searchParams: Promise<{ regime?: string }> }) {
  const supabase = await clientSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) redirect("/connexion");

  const { data: abonnement } = await clientAdmin()
    .from("abonnes")
    .select("statut")
    .eq("email", user.email.toLowerCase())
    .maybeSingle();
  if (abonnement?.statut !== "actif") redirect("/connexion");

  const { regime } = await searchParams;
  const choix = regimes.find((r) => r.id === regime);
  const liste = choix ? recettes.filter((r) => choix.id === "aucun" || r.tags.includes(choix.id)) : [];

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      <h1 className="font-titre text-3xl font-bold leading-tight">Ton plan</h1>
            <a
        href="/situation"
        className="mt-4 block rounded-full border-2 border-sauge px-6 py-4 text-center text-lg font-semibold text-sauge"
      >
        Ma situation (choisir ma maladie)
      </a>

      <h2 className="mt-8 font-titre text-xl font-semibold text-sauge">Tes recettes</h2>
      <p className="mt-2 leading-relaxed">Choisis ton régime : tu ne verras que les recettes qui te concernent.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {regimes.map((r) => (
          <a
            key={r.id}
            href={`/espace?regime=${r.id}`}
            className={`rounded-full border border-sauge px-4 py-2 ${r.id === regime ? "bg-sauge text-white" : "text-sauge"}`}
          >
            {r.label}
          </a>
        ))}
      </div>

      {choix && (
        <div className="mt-4 divide-y divide-sauge/30 border-y border-sauge/30">
          {liste.map((r) => (
            <details key={r.titre} className="py-4">
              <summary className="cursor-pointer text-lg font-semibold">{r.titre}</summary>
              <ul className="mt-2 list-inside list-disc leading-relaxed">
                {r.ingredients.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
              <p className="mt-3 leading-relaxed">
                <span className="font-semibold">Pourquoi cette association : </span>
                {r.astuce}
              </p>
            </details>
          ))}
        </div>
      )}

      <h2 className="mt-12 font-titre text-xl font-semibold text-sauge">Le savais-tu ?</h2>
      <div className="mt-3 divide-y divide-sauge/30 border-y border-sauge/30">
        {gGenes.map((g) => (
          <details key={g.id} className="py-4">
            <summary className="cursor-pointer text-lg font-semibold">{g.label}</summary>
            <p className="mt-2 leading-relaxed">{g.carte}</p>
          </details>
        ))}
      </div>
      <a
        href="/savoir"
        className="mt-4 block rounded-full border border-sauge px-6 py-4 text-center text-lg font-semibold text-sauge"
      >
        Voir toutes les cartes
      </a>

      <h2 className="mt-12 font-titre text-xl font-semibold text-sauge">Ton journal de bord</h2>
      <p className="mt-2 leading-relaxed">Note ta journée en 30 secondes et repère ce qui te fait du bien.</p>
      <a
        href="/journal"
        className="mt-4 block rounded-full bg-terracotta px-6 py-4 text-center text-lg font-semibold text-white"
      >
        Ouvrir mon journal
      </a>

      <form action={deconnecter} className="mt-12">
        <button type="submit" className="text-sauge underline">
          Me déconnecter
        </button>
      </form>
      <p className="mt-6 text-sm leading-relaxed text-brun/70">Ce contenu ne remplace pas le suivi de ton médecin.</p>
    </main>
  );
}
