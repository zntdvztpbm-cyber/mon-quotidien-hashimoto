"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { rangerClavier } from "../Chargement";
import { racines, sansAccents, type Resultat } from "./recherche-outils";

function Surligne({ texte, rac }: { texte: string; rac: string[] }) {
  return (
    <>
      {texte.split(/([^\p{L}\p{N}]+)/u).map((m, i) =>
        m && rac.some((r) => sansAccents(m).startsWith(r)) ? (
          <mark key={i} className="rounded bg-terracotta/20 px-0.5 text-brun">
            {m}
          </mark>
        ) : (
          m
        ),
      )}
    </>
  );
}

const dateCourte = (j: string) => new Date(`${j}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// Barre de recherche au-dessus du calendrier : les jours trouvés sont entourés dans le calendrier.
export default function Recherche() {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Resultat[] | null>(null);
  const [enCours, setEnCours] = useState(false);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (minuteur.current) clearTimeout(minuteur.current);
    if (racines(q).length === 0) {
      setRes(null);
      return;
    }
    const ctrl = new AbortController();
    minuteur.current = setTimeout(async () => {
      setEnCours(true);
      try {
        const r = await fetch(`/api/journal/recherche?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        setRes(((await r.json()) as { resultats: Resultat[] }).resultats);
      } catch {}
      setEnCours(false);
    }, 300);
    return () => ctrl.abort();
  }, [q]);

  const rac = racines(q);
  const jours = [...new Set((res ?? []).map((r) => r.jour))];

  return (
    <div className="mx-auto mt-6 max-w-xl">
      {jours.length > 0 && (
        <style>{`${jours.map((j) => `[data-jour="${j}"]`).join(",")}{box-shadow:0 0 0 3px #4F6B57}`}</style>
      )}
      <label className="flex h-12 items-center gap-2 rounded-full border border-sauge/40 bg-white px-4">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-sauge" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span className="sr-only">Rechercher dans mon journal</span>
        <input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && rangerClavier()}
          placeholder="Rechercher : brûlures, règles crampes…"
          className="h-10 min-w-0 flex-1 bg-transparent text-base outline-none"
        />
        {q && (
          <button type="button" onClick={() => setQ("")} aria-label="Effacer la recherche" className="flex h-9 w-9 items-center justify-center text-xl text-brun/50">
            ×
          </button>
        )}
      </label>

      {res && (
        <div className="mt-3">
          <p className="px-2 text-sm font-semibold text-sauge" aria-live="polite">
            {enCours && res.length === 0
              ? "Recherche…"
              : jours.length
                ? `${jours.length} jour${jours.length > 1 ? "s" : ""} trouvé${jours.length > 1 ? "s" : ""}`
                : `Rien trouvé pour « ${q.trim()} »`}
          </p>
          <ul className="mt-2 max-h-[45vh] space-y-2 overflow-y-auto">
            {res.map((r, i) => (
              <li key={`${r.jour}-${r.rubrique}-${i}`}>
                <Link
                  prefetch={false}
                  href={`/journal?annee=${r.jour.slice(0, 4)}&jour=${r.jour}`}
                  className="block rounded-2xl border border-[#e3dccf] bg-white px-4 py-3 text-base leading-snug"
                >
                  <span className="font-semibold text-sauge">{dateCourte(r.jour)}</span>
                  <span className="text-sm text-brun/60"> · {r.rubrique}</span>
                  <span className="mt-1 block">
                    <Surligne texte={r.texte} rac={rac} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
