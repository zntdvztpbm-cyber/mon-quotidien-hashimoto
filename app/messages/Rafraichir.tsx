"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Recharge la page régulièrement pour voir arriver les nouveaux messages (seulement quand l'écran est visible).
export default function Rafraichir({ secondes }: { secondes: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, secondes * 1000);
    return () => clearInterval(t);
  }, [router, secondes]);
  return null;
}
