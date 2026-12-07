"use client";
// Liste de propositions sous un champ (nom du lieu ou adresse), mise à jour pendant qu'on écrit.
import { useEffect, useRef, useState } from "react";

export type Suggestion = { nom: string; adresse: string; pays: string; type: string; lat: number; lon: number };

export default function Suggestions({
  texte,
  mode,
  centre,
  choisir,
}: {
  texte: string;
  mode: "lieu" | "adresse";
  centre: () => { lat: number; lon: number } | null;
  choisir: (s: Suggestion) => void;
}) {
  const [liste, setListe] = useState<Suggestion[]>([]);
  const [cache, setCache] = useState(false);
  const dernier = useRef("");

  useEffect(() => {
    const q = texte.trim();
    if (q.length < 3 || q === dernier.current) {
      if (q.length < 3) setListe([]);
      return;
    }
    setCache(false);
    const t = setTimeout(async () => {
      dernier.current = q;
      const c = centre();
      try {
        const r = await fetch(`/api/suggestions?mode=${mode}&q=${encodeURIComponent(q)}${c ? `&lat=${c.lat.toFixed(3)}&lon=${c.lon.toFixed(3)}` : ""}`).then((x) => x.json());
        if (dernier.current === q) setListe(r.suggestions ?? []);
      } catch {
        setListe([]);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [texte, mode, centre]);

  if (cache || !liste.length) return null;
  return (
    <ul className="mt-1 divide-y divide-sauge/15 overflow-hidden rounded-2xl border border-sauge/30 bg-white shadow-sm" role="listbox">
      {liste.map((s, i) => (
        <li key={i}>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              dernier.current = mode === "lieu" ? s.nom : s.adresse;
              setCache(true);
              setListe([]);
              choisir(s);
            }}
            className="block w-full px-4 py-3 text-left"
          >
            {s.nom && <span className="block font-semibold">{s.nom}</span>}
            <span className={s.nom ? "block text-sm text-brun/70" : "block"}>
              {s.adresse}
              {s.pays && s.pays !== "FR" ? ` (${s.pays})` : ""}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
