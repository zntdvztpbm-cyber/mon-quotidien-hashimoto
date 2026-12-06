"use client";

import { useEffect } from "react";

export default function Erreur({ reset }: { reset: () => void }) {
  // Cause la plus fréquente : une nouvelle version de l'app a été mise en ligne pendant que la page était ouverte.
  // On recharge donc la page une fois, automatiquement (le journal garde ce qui était en cours d'écriture).
  useEffect(() => {
    try {
      const cle = "alliee-rechargement";
      const dernier = Number(sessionStorage.getItem(cle) ?? 0);
      if (Date.now() - dernier > 30000) {
        sessionStorage.setItem(cle, String(Date.now()));
        window.location.reload();
      }
    } catch {}
  }, []);

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-16">
      <h1 className="font-titre text-3xl font-bold leading-tight">Un souci est survenu de notre côté.</h1>
      <p className="mt-4 text-lg leading-relaxed">
        Réessaie dans un instant. Si le problème continue, reviens à l’accueil.
      </p>
      <button
        onClick={() => reset()}
        className="mt-8 block w-full rounded-full bg-terracotta px-6 py-4 text-lg font-semibold text-white"
      >
        Réessayer
      </button>
      <a href="/" className="mt-4 block py-2 text-center text-sauge underline">
        Retour à l’accueil
      </a>
    </main>
  );
}
