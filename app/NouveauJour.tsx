"use client";

import { useEffect } from "react";

// Quand on revient sur l'app un autre jour (onglet resté ouvert, retour en arrière),
// la page est rechargée : séances, hydratation et journal repartent sur la nouvelle journée.
const jourParis = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());

export default function NouveauJour() {
  useEffect(() => {
    const charge = jourParis();
    const verifier = () => {
      if (document.visibilityState === "visible" && jourParis() !== charge) window.location.reload();
    };
    const auRetour = (e: PageTransitionEvent) => {
      if (e.persisted) verifier();
    };
    document.addEventListener("visibilitychange", verifier);
    window.addEventListener("focus", verifier);
    window.addEventListener("pageshow", auRetour);
    return () => {
      document.removeEventListener("visibilitychange", verifier);
      window.removeEventListener("focus", verifier);
      window.removeEventListener("pageshow", auRetour);
    };
  }, []);
  return null;
}
