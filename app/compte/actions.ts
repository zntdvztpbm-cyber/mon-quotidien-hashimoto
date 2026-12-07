"use server";

import Stripe from "stripe";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { abonneConnecte } from "@/lib/acces";
import { clientAdmin, clientSupabase } from "@/lib/supabase";

export async function deconnecter() {
  const supabase = await clientSupabase();
  await supabase.auth.signOut();
  (await cookies()).delete("alliee_membre");
  (await cookies()).delete("alliee_sexe");
  (await cookies()).delete("alliee_suivi");
  redirect("/");
}

// Ouvre l'espace de gestion Stripe (moyen de paiement, factures, résiliation), puis revient sur « Mon compte ».
export async function gererAbonnement() {
  const { email } = await abonneConnecte();
  const { data } = await clientAdmin().from("abonnes").select("stripe_customer_id").eq("email", email).maybeSingle();
  const client = data?.stripe_customer_id as string | null;
  const cle = process.env.STRIPE_SECRET_KEY;
  if (!client || !cle) redirect("/compte?abonnement=absent");

  const h = await headers();
  const origine = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  let url: string;
  try {
    const session = await new Stripe(cle).billingPortal.sessions.create({ customer: client, return_url: `${origine}/compte` });
    url = session.url;
  } catch (e) {
    const err = e as { type?: string; code?: string; message?: string };
    console.error("portail Stripe:", err.type, err.code, err.message);
    redirect("/compte?abonnement=erreur");
  }
  redirect(url);
}

// Annulation : on ouvre directement l'écran d'annulation de Stripe, puis on revient sur la page « au revoir ».
// L'abonnement s'arrête à la fin de la période déjà payée : l'accès complet reste ouvert jusque-là.
export async function annulerAbonnement() {
  const { email } = await abonneConnecte();
  const { data } = await clientAdmin().from("abonnes").select("stripe_customer_id, stripe_subscription_id").eq("email", email).maybeSingle();
  const client = data?.stripe_customer_id as string | null;
  const abonnement = data?.stripe_subscription_id as string | null;
  const cle = process.env.STRIPE_SECRET_KEY;
  if (!client || !abonnement || !cle) redirect("/compte?abonnement=absent");
  const h = await headers();
  const origine = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  let url: string;
  try {
    const session = await new Stripe(cle).billingPortal.sessions.create({
      customer: client,
      return_url: `${origine}/compte`,
      flow_data: {
        type: "subscription_cancel",
        subscription_cancel: { subscription: abonnement },
        after_completion: { type: "redirect", redirect: { return_url: `${origine}/au-revoir` } },
      },
    });
    url = session.url;
  } catch (e) {
    const err = e as { type?: string; code?: string; message?: string };
    console.error("annulation Stripe:", err.type, err.code, err.message);
    redirect("/compte?abonnement=erreur");
  }
  redirect(url);
}
