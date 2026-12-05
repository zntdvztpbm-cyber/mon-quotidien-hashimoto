import { redirect } from "next/navigation";
import { clientSupabase } from "@/lib/supabase";
import { lecteur } from "@/lib/acces";
import { appliquerParcours, chargerBesoins } from "@/lib/profil";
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

export default async function Espace({ searchParams }: { searchParams: Promise<{ profil?: string }> }) {
  const { email, abonne, pathologies } = await lecteur();
  if (email) await appliquerParcours(email);
  const { quotidien, sport, total } = await chargerBesoins(email, pathologies);
  const { profil: profilOk } = await searchParams;

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      {!abonne && <Bandeau />}

      <div className="flex items-center justify-between gap-4">
        <h1 className="font-titre text-3xl font-bold leading-tight">Ton plan</h1>
        {abonne ? (
          <form action={deconnecter}>
            <button type="submit" className="text-sm text-sauge underline">
              Me déconnecter
            </button>
          </form>
        ) : (
          <a href="/connexion" className="text-sm text-sauge underline">
            Me connecter
          </a>
        )}
      </div>
      <Verrou actif={!abonne}>
        <p className="mt-2 flex flex-wrap gap-x-5 text-sm font-semibold">
          <a href="/profil" className="text-sauge underline">
            Mon profil
          </a>
          <a href="/situation" className="text-sauge underline">
            Ma situation
          </a>
        </p>
      </Verrou>

      {profilOk && (
        <p role="status" className="mt-4 rounded-2xl bg-sauge/15 px-5 py-4 text-lg">
          Ton profil est enregistré.
        </p>
      )}

      <section className="mt-6 rounded-2xl border border-sauge/30 bg-white px-5 py-5">
        <h2 className="font-titre text-xl font-semibold text-sauge">Tes besoins du jour</h2>
        {total && quotidien ? (
          <>
            <p className="mt-2 font-titre text-4xl font-bold">
              {arrondi(total)} <span className="text-xl font-semibold">kcal</span>
            </p>
            <p className="mt-1 leading-relaxed text-brun/80">
              {arrondi(quotidien)} kcal pour ta journée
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
            <a href="/recettes" className="mt-4 inline-block text-sm font-semibold text-sauge underline">
              Ajouter mon activité physique du jour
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

      <p className="mt-6 text-sm leading-relaxed text-brun/70">
        Ce contenu ne remplace pas le suivi de ton médecin. Les besoins sont estimés avec la formule de Black et al. :
        pendant une grossesse, une poussée ou un cancer, demande conseil à ton équipe soignante.
      </p>
    </main>
  );
}
