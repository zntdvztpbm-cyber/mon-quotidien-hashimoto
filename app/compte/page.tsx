import Link from "next/link";
import { membreConnecte } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import { annulerAbonnement, deconnecter, gererAbonnement } from "./actions";
import { dateFr, finAbonnement } from "@/lib/stripe";
import Avatar from "../Avatar";

export const metadata = { title: "Mon compte – Alliée" };

const MESSAGES: Record<string, string> = {
  absent: "Ton abonnement n’est pas relié à un paiement en ligne. Pour toute question, écris-nous.",
  erreur: "L’espace de gestion de l’abonnement n’a pas pu s’ouvrir. Réessaie dans un instant.",
};

function Fleche() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-brun/40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

const ligne = "flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-lg";

export default async function Compte({ searchParams }: { searchParams: Promise<{ abonnement?: string; enregistre?: string }> }) {
  const { email, statut } = await membreConnecte();
  const { abonnement, enregistre } = await searchParams;
  const { data } = await clientAdmin().from("abonnes").select("pseudo, photo, stripe_subscription_id").eq("email", email).maybeSingle();
  const fin = statut === "actif" ? await finAbonnement((data?.stripe_subscription_id as string | null) ?? null) : null;
  const pseudo = (data?.pseudo as string | null) ?? "";
  const photo = (data?.photo as string | null) ?? null;

  return (
    <main className="etroit mx-auto max-w-xl px-6 pb-16 pt-10">
      <Link prefetch={true} href="/espace" className="text-sm font-semibold text-sauge underline">
        ← Retour à l’accueil
      </Link>
      <h1 className="mt-4 font-titre text-3xl font-bold leading-tight">Mon compte</h1>

      <div className="mt-6 flex items-center gap-4">
        <Avatar photo={photo} pseudo={pseudo} taille="h-16 w-16 text-2xl" />
        <div className="min-w-0">
          <p className="truncate text-xl font-semibold">{pseudo || "Mon profil"}</p>
          <p className="truncate text-sm text-brun/70">{email}</p>
          <p className="mt-1 inline-block rounded-full bg-sauge/15 px-3 py-0.5 text-sm font-semibold text-sauge">
            {statut === "actif" ? "Abonnement actif" : "Accès gratuit"}
          </p>
        </div>
      </div>

      {enregistre && (
        <p role="status" className="mt-6 rounded-2xl bg-sauge/15 px-5 py-4 text-lg">
          C’est enregistré.
        </p>
      )}

      {abonnement && MESSAGES[abonnement] && (
        <p role="alert" className="mt-6 rounded-2xl border border-terracotta px-5 py-4 text-lg text-terracotta">
          {MESSAGES[abonnement]}
        </p>
      )}

      <section className="mt-8">
        <h2 className="px-1 font-titre text-xl font-semibold text-sauge">Mon compte</h2>
        <div className="mt-2 divide-y divide-sauge/20 overflow-hidden rounded-2xl border border-sauge/30 bg-white">
          <Link prefetch={true} href="/profil?section=identite" className={ligne}>
            <span>Ma photo et mon pseudo</span>
            <Fleche />
          </Link>
          <Link prefetch={true} href="/profil?section=infos" className={ligne}>
            <span>Mes informations personnelles</span>
            <Fleche />
          </Link>
          <Link prefetch={true} href="/profil?section=motdepasse" className={ligne}>
            <span>Mon mot de passe</span>
            <Fleche />
          </Link>
          <Link prefetch={true} href="/profil?section=situation" className={ligne}>
            <span>Ma situation et mes régimes</span>
            <Fleche />
          </Link>
          <Link prefetch={true} href="/profil?section=mesures" className={ligne}>
            <span>Mes mesures et mon activité</span>
            <Fleche />
          </Link>
          <Link prefetch={true} href="/profil?section=visibilite" className={ligne}>
            <span>Ma visibilité sur la Map</span>
            <Fleche />
          </Link>
          {statut === "actif" && (
            <Link prefetch={true} href="/compte/messages" className={ligne}>
              <span>
                Mes messages
                <span className="block text-sm text-brun/70">Sonnerie, fond des discussions</span>
              </span>
              <Fleche />
            </Link>
          )}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="px-1 font-titre text-xl font-semibold text-sauge">Mon abonnement</h2>
        {statut === "actif" ? (
          <>
            {fin && (
              <p className="mt-2 rounded-2xl bg-sauge/15 px-5 py-4 leading-relaxed">
                Ton abonnement est annulé. Tu gardes l&rsquo;accès complet jusqu&rsquo;au <strong>{dateFr(fin)}</strong>, sans nouveau prélèvement. Tu peux le réactiver
                à tout moment dans « Gérer mon abonnement ».
              </p>
            )}
            <div className="mt-2 divide-y divide-sauge/20 overflow-hidden rounded-2xl border border-sauge/30 bg-white">
              <form action={gererAbonnement}>
                <button type="submit" className={ligne}>
                  <span>
                    Gérer mon abonnement
                    <span className="block text-sm text-brun/70">Moyen de paiement, factures{fin ? ", réactivation" : ""}</span>
                  </span>
                  <Fleche />
                </button>
              </form>
              {!fin && (
                <form action={annulerAbonnement}>
                  <button type="submit" className={ligne}>
                    <span className="text-terracotta">Annuler mon abonnement</span>
                    <Fleche />
                  </button>
                </form>
              )}
            </div>
          </>
        ) : (
          <div className="mt-2 overflow-hidden rounded-2xl border border-sauge/30 bg-white">
            <Link prefetch={true} href="/plan" className={ligne}>
              <span>
                Passer à l&rsquo;accès complet
                <span className="block text-sm text-brun/70">Ton plan, ta recette offerte et l&rsquo;abonnement</span>
              </span>
              <Fleche />
            </Link>
          </div>
        )}
      </section>

      <form action={deconnecter} className="mt-10 text-center">
        <button type="submit" className="text-lg font-semibold text-terracotta">
          Me déconnecter
        </button>
      </form>
    </main>
  );
}
