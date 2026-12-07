import Link from "next/link";
import { membreConnecte } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import { dateFr, finAbonnement } from "@/lib/stripe";

export const metadata = { title: "À bientôt – Alliée" };

// Après l'annulation dans Stripe : confirmation, et date jusqu'à laquelle l'accès complet reste ouvert.
export default async function AuRevoir() {
  const { email } = await membreConnecte();
  const { data } = await clientAdmin().from("abonnes").select("stripe_subscription_id").eq("email", email).maybeSingle();
  const fin = await finAbonnement((data?.stripe_subscription_id as string | null) ?? null);
  return (
    <main className="mx-auto flex min-h-[80vh] max-w-xl flex-col items-center justify-center px-6 py-12 text-center">
      <span className="flex h-24 w-24 items-center justify-center rounded-full bg-sauge" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="h-12 w-12" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </span>
      <h1 className="mt-8 font-titre text-3xl font-bold leading-tight">Tu vas nous manquer</h1>
      <p className="mt-4 text-lg leading-relaxed text-brun/80">
        Ton abonnement est bien annulé.{" "}
        {fin ? (
          <>
            Tu gardes l&rsquo;accès complet jusqu&rsquo;au <strong>{dateFr(fin)}</strong>, et tu ne seras plus prélevée.
          </>
        ) : (
          "Tu ne seras plus prélevée."
        )}{" "}
        Ton compte et ton journal restent là si tu reviens.
      </p>
      <Link prefetch={true} href="/espace" className="mt-10 block w-full rounded-full bg-sauge px-6 py-4 text-lg font-semibold text-white">
        Retourner sur le site
      </Link>
    </main>
  );
}
