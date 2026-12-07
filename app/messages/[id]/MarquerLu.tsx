"use client";

import { useEffect } from "react";
import { marquerLu } from "../actions";

// Conversation affichée à l'écran : ses messages reçus passent en « lus » (et à chaque nouveau message reçu).
export default function MarquerLu({ de }: { de: string }) {
  useEffect(() => {
    marquerLu(de).catch(() => {});
    const t = setInterval(() => {
      if (document.visibilityState === "visible") marquerLu(de).catch(() => {});
    }, 6000);
    return () => clearInterval(t);
  }, [de]);
  return null;
}
