import Stripe from "stripe";
import { headers } from "next/headers";

export function stripe() {
  const cle = process.env.STRIPE_SECRET_KEY;
  if (!cle) throw new Error("STRIPE_SECRET_KEY manquante");
  return new Stripe(cle);
}

export async function origine() {
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
}

// Le prix de l'abonnement (9,90 € par mois) : celui de la variable STRIPE_PRICE_ID, sinon retrouvé dans Stripe.
let prixMemoire: string | null = null;
export async function prixAbonnement(): Promise<string> {
  if (process.env.STRIPE_PRICE_ID) return process.env.STRIPE_PRICE_ID;
  if (prixMemoire) return prixMemoire;
  const { data } = await stripe().prices.list({ active: true, type: "recurring", limit: 100 });
  const prix = data.find((p) => p.unit_amount === 990 && p.currency === "eur" && p.recurring?.interval === "month") ?? data.find((p) => p.unit_amount === 990);
  if (!prix) throw new Error("Prix 9,90 € introuvable dans Stripe");
  prixMemoire = prix.id;
  return prix.id;
}

// Date de fin d'un abonnement annulé (accès gardé jusqu'à cette date), ou null s'il continue.
export async function finAbonnement(idAbonnement: string | null): Promise<Date | null> {
  if (!idAbonnement) return null;
  try {
    const a = await stripe().subscriptions.retrieve(idAbonnement);
    if (a.status === "canceled") return null;
    const fin = a.cancel_at ?? (a.cancel_at_period_end ? (a.items.data[0] as unknown as { current_period_end?: number })?.current_period_end ?? (a as unknown as { current_period_end?: number }).current_period_end : null);
    return fin ? new Date(fin * 1000) : null;
  } catch {
    return null;
  }
}

export const dateFr = (d: Date) => d.toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long", year: "numeric" });
