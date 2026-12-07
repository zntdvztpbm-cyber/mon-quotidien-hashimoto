"use client";
// Appli ouverte : quand un nouveau message arrive, la sonnerie choisie dans Mon compte, Mes messages, retentit.
import { useEffect } from "react";
import { CLE_SONNERIE, jouerSonnerie, preparerSon } from "@/lib/reglages-messages";

export default function Sonnerie() {
  useEffect(() => {
    if (!document.cookie.split("; ").includes("alliee_membre=actif")) return;
    const debloquer = () => preparerSon();
    document.addEventListener("touchend", debloquer, { once: true, capture: true });
    document.addEventListener("click", debloquer, { once: true, capture: true });
    let avant: number | null = null;
    const verifier = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const { n } = (await (await fetch("/api/non-lus", { cache: "no-store" })).json()) as { n: number };
        if (avant !== null && n > avant) {
          let son = "douce";
          try {
            son = localStorage.getItem(CLE_SONNERIE) ?? "douce";
          } catch {}
          jouerSonnerie(son);
        }
        avant = n;
      } catch {}
    };
    verifier();
    const t = setInterval(verifier, 12000);
    return () => clearInterval(t);
  }, []);
  return null;
}
