"use client";
// Bannière d'achat qui monte du bas de l'écran sur « Mon plan » : prix et bouton d'abonnement, toujours à portée de main.
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { payer } from "./payer";

function Bouton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="rounded-full bg-terracotta px-5 py-3 text-center font-semibold text-white">
      {pending ? "Ouverture…" : "Garder mon plan"}
    </button>
  );
}

export default function BanniereAchat() {
  const [vue, setVue] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVue(true), 1200);
    return () => clearTimeout(t);
  }, []);
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-50 border-t border-sauge/20 bg-creme/95 px-5 pt-4 shadow-[0_-8px_24px_rgba(46,38,34,0.12)] backdrop-blur transition-transform duration-500 ${vue ? "translate-y-0" : "translate-y-full"}`}
      style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-xl items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="whitespace-nowrap font-titre text-xl font-bold leading-tight">9,90 € par mois</p>
          <p className="text-sm text-brun/70">Soit 0,33 € par jour, sans engagement.</p>
        </div>
        {/* Ouvre directement la page de paiement Stripe, sans écran d'attente. */}
        <form action={payer} data-sans-chargement className="shrink-0">
          <Bouton />
        </form>
      </div>
    </div>
  );
}
