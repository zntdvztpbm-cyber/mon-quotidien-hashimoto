"use client";
// Sous chaque recette : l'ajouter à la liste de courses (ou l'en retirer).
import { useEffect, useState } from "react";
import { CLE_COURSES, ecrireListe, lireListe } from "./courses-outils";

export default function BoutonCourses({ titre }: { titre: string }) {
  const [dans, setDans] = useState(false);
  useEffect(() => {
    const maj = () => setDans(lireListe(CLE_COURSES).includes(titre));
    maj();
    window.addEventListener("alliee:courses", maj);
    return () => window.removeEventListener("alliee:courses", maj);
  }, [titre]);
  return (
    <button
      type="button"
      aria-pressed={dans}
      onClick={() => {
        const l = lireListe(CLE_COURSES);
        ecrireListe(CLE_COURSES, dans ? l.filter((t) => t !== titre) : [...l, titre]);
      }}
      className={`mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${dans ? "border-sauge bg-sauge text-white" : "border-sauge/50 text-sauge"}`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {dans ? <path d="m5 12.5 4.5 4.5L19 7.5" /> : <path d="M12 5v14M5 12h14" />}
      </svg>
      {dans ? "Dans ma liste de courses" : "Ajouter à ma liste de courses"}
    </button>
  );
}
