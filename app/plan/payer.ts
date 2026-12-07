"use server";

import { redirect } from "next/navigation";
import { membreConnecte } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import { origine, prixAbonnement, stripe } from "@/lib/stripe";

// Paiement de l'abonnement : page de paiement Stripe avec vérification par la banque (3D Secure) demandée pour chaque carte.
// Apple Pay et Google Pay sont déjà validés sur le téléphone (Face ID, empreinte, code) : la banque ne redemande rien.
export async function payer() {
  const { email } = await membreConnecte();
  const { data } = await clientAdmin().from("abonnes").select("stripe_customer_id").eq("email", email).maybeSingle();
  const client = (data?.stripe_customer_id as string | null) ?? null;
  const base = await origine();
  let url: string | null = null;
  try {
    const session = await stripe().checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: await prixAbonnement(), quantity: 1 }],
      ...(client ? { customer: client } : { customer_email: email }),
      payment_method_options: { card: { request_three_d_secure: "any" } },
      locale: "fr",
      // Toujours 9,90 €, même depuis l’étranger (pas de conversion automatique dans la monnaie du visiteur).
      adaptive_pricing: { enabled: false },
      success_url: `${base}/merci?session={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/plan`,
    });
    url = session.url;
  } catch (e) {
    const err = e as { type?: string; code?: string; message?: string };
    console.error("paiement Stripe:", err.type, err.code, err.message);
  }
  if (!url) redirect("/plan?paiement=erreur");
  redirect(url);
}

// Retour de Stripe : on vérifie le paiement tout de suite (sans attendre le webhook) et on ouvre l'accès complet.
export async function verifierPaiement(idSession: string): Promise<"ok" | "attente" | "erreur"> {
  if (!/^cs_[A-Za-z0-9_]+$/.test(idSession)) return "erreur";
  try {
    const s = await stripe().checkout.sessions.retrieve(idSession);
    const email = (s.customer_details?.email ?? s.customer_email ?? "").trim().toLowerCase();
    if (s.status !== "complete" || (s.payment_status !== "paid" && s.payment_status !== "no_payment_required")) return "attente";
    if (!email) return "erreur";
    const { error } = await clientAdmin()
      .from("abonnes")
      .upsert(
        {
          email,
          statut: "actif",
          stripe_customer_id: typeof s.customer === "string" ? s.customer : null,
          stripe_subscription_id: typeof s.subscription === "string" ? s.subscription : null,
        },
        { onConflict: "email" },
      );
    if (error) return "erreur";
    const { cookies } = await import("next/headers");
    (await cookies()).set("alliee_membre", "actif", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return "ok";
  } catch {
    return "erreur";
  }
}
