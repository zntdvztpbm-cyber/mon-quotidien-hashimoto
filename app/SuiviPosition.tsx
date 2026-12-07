"use client";
// « Suivre ma position » (Map) : à l'ouverture de l'appli, la ville affichée sur la Map suit le téléphone.
// Seule la ville est enregistrée, jamais la position exacte. Au plus une mise à jour toutes les 30 minutes.
import { useEffect } from "react";
import { majVillePosition } from "./profil/actions";

export default function SuiviPosition() {
  useEffect(() => {
    if (!document.cookie.split("; ").includes("alliee_suivi=1") || !("geolocation" in navigator)) return;
    try {
      const dernier = Number(localStorage.getItem("alliee-suivi-le") ?? 0);
      if (Date.now() - dernier < 30 * 60 * 1000) return;
    } catch {}
    navigator.geolocation.getCurrentPosition(
      (p) => {
        try {
          localStorage.setItem("alliee-suivi-le", String(Date.now()));
        } catch {}
        majVillePosition(p.coords.latitude, p.coords.longitude).catch(() => {});
      },
      () => {},
      { enableHighAccuracy: false, maximumAge: 30 * 60 * 1000, timeout: 15000 },
    );
  }, []);
  return null;
}
