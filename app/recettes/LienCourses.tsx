"use client";
// Petit bouton « Liste de courses » à droite de « Mes recettes », avec le nombre de recettes choisies.
import Link from "next/link";
import { useEffect, useState } from "react";
import { CLE_COURSES, lireListe } from "./courses-outils";

export default function LienCourses() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const maj = () => setN(lireListe(CLE_COURSES).length);
    maj();
    window.addEventListener("alliee:courses", maj);
    return () => window.removeEventListener("alliee:courses", maj);
  }, []);
  return (
    <Link prefetch={true} href="/recettes/courses" className="relative inline-flex items-center gap-1.5 rounded-full border border-sauge/50 px-3 py-1.5 text-sm font-semibold text-sauge">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
      </svg>
      Liste de courses
      {n > 0 && <span className="ml-0.5 rounded-full bg-sauge px-1.5 text-xs leading-5 text-white">{n}</span>}
    </Link>
  );
}
