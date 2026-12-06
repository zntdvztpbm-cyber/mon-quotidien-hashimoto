"use client";

import { useEffect } from "react";

// Quand on touche un thème en haut de la page, sa bannière s'ouvre en plus de défiler jusqu'à elle.
export default function OuvrirTheme() {
  useEffect(() => {
    const ouvrir = (id: string) => {
      const el = document.getElementById(id);
      if (el instanceof HTMLDetailsElement) el.open = true;
    };
    if (location.hash) ouvrir(location.hash.slice(1));
    const clic = (e: MouseEvent) => {
      const lien = (e.target as HTMLElement).closest('a[href^="#"]');
      if (lien) ouvrir(lien.getAttribute("href")!.slice(1));
    };
    document.addEventListener("click", clic);
    return () => document.removeEventListener("click", clic);
  }, []);
  return null;
}
