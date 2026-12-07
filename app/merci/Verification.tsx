"use client";

import { useEffect, useState } from "react";
import { verifierPaiement } from "../plan/payer";

// Retour de la page de paiement : le A et le cœur s'affichent pendant qu'on vérifie la transaction auprès de Stripe.
export default function Verification({ session }: { session: string }) {
  const [etat, setEtat] = useState<"verif" | "ok" | "attente" | "erreur">(session ? "verif" : "ok");
  useEffect(() => {
    if (!session) return;
    let vivant = true;
    const debut = performance.now();
    window.dispatchEvent(new CustomEvent("alliee:chargement", { detail: true }));
    (async () => {
      let r: "ok" | "attente" | "erreur" = "attente";
      // Un paiement peut mettre quelques secondes à être confirmé par la banque : on réessaie un peu.
      for (let i = 0; i < 6 && vivant; i++) {
        r = await verifierPaiement(session);
        if (r !== "attente") break;
        await new Promise((ok) => setTimeout(ok, 2000));
      }
      // L'animation (le A s'écrit, puis le cœur se trace : 2,6 s) se termine toujours avant la page de remerciement.
      const reste = 2900 - (performance.now() - debut);
      if (reste > 0) await new Promise((ok) => setTimeout(ok, reste));
      if (!vivant) return;
      window.dispatchEvent(new CustomEvent("alliee:chargement", { detail: false }));
      setEtat(r);
    })();
    return () => {
      vivant = false;
    };
  }, [session]);

  if (etat === "verif") return <p className="text-center text-lg text-brun/70">Je vérifie ton paiement…</p>;
  if (etat === "attente" || etat === "erreur")
    return (
      <>
        <h1 className="font-titre text-3xl font-bold leading-tight">Ton paiement est en cours de confirmation.</h1>
        <p className="mt-4 text-lg leading-relaxed">
          Ta banque n’a pas encore répondu. Ton accès complet s’ouvrira dès la confirmation, en général en quelques minutes. Tu n’as rien à refaire.
        </p>
        <a href="/espace" className="mt-8 block rounded-full bg-terracotta px-6 py-4 text-center text-lg font-semibold text-white">
          Aller à mon accueil
        </a>
      </>
    );
  return (
    <>
      <h1 className="font-titre text-3xl font-bold leading-tight">Merci, ton paiement est confirmé.</h1>
      <p className="mt-4 text-lg leading-relaxed">Ton accès complet est ouvert : recettes, scan, journal, Map et messages.</p>
      <a href="/espace" className="mt-8 block rounded-full bg-terracotta px-6 py-4 text-center text-lg font-semibold text-white">
        Ouvrir mon plan
      </a>
    </>
  );
}
