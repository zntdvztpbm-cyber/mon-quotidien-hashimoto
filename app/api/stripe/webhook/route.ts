import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const cleStripe = process.env.STRIPE_SECRET_KEY;
  const secretWebhook = process.env.STRIPE_WEBHOOK_SECRET;
  const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cleSupabase = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!cleStripe || !secretWebhook || !urlSupabase || !cleSupabase) {
    return new Response("Configuration manquante", { status: 500 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return new Response("Signature manquante", { status: 400 });
  }

  const stripe = new Stripe(cleStripe);
  const corps = await req.text();

  let evenement: Stripe.Event;
  try {
    evenement = stripe.webhooks.constructEvent(corps, signature, secretWebhook);
  } catch {
    return new Response("Signature invalide", { status: 400 });
  }

  const supabase = createClient(urlSupabase, cleSupabase);

  if (evenement.type === "checkout.session.completed") {
    const session = evenement.data.object as Stripe.Checkout.Session;
    const email = (session.customer_details?.email ?? session.customer_email ?? "").trim().toLowerCase();
    const paye = session.payment_status === "paid" || session.payment_status === "no_payment_required";

    if (email && paye) {
      const { error } = await supabase.from("abonnes").upsert(
        {
          email,
          statut: "actif",
          stripe_customer_id: typeof session.customer === "string" ? session.customer : null,
          stripe_subscription_id: typeof session.subscription === "string" ? session.subscription : null,
        },
        { onConflict: "email" }
      );
      if (error) {
                return new Response("Erreur d'enregistrement : " + error.message, { status: 500 });
      }
    }
  }

  // Fin réelle de l'abonnement (à la fin de la période payée) : le compte reste, en accès gratuit.
  if (evenement.type === "customer.subscription.deleted") {
    const abonnement = evenement.data.object as Stripe.Subscription;
    const { error } = await supabase
      .from("abonnes")
      .update({ statut: "gratuit" })
      .eq("stripe_subscription_id", abonnement.id);
    if (error) {
      return new Response("Erreur de mise à jour", { status: 500 });
    }
  }

  return new Response("ok", { status: 200 });
}
