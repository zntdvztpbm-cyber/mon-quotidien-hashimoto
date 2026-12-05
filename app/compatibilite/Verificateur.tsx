"use client";

import { useMemo, useState } from "react";
import { aliments, normaliser, situations, type SituationId, type Verdict } from "./avis";
import { trouver } from "./approx";
import Scanner from "./Scanner";
const style: Record<Verdict, { titre: string; icone: string; carte: string; pastille: string }> = {
  v: {
    titre: "Compatible",
    icone: "✓",
    carte: "border-green-700/40 bg-green-50",
    pastille: "bg-green-200 text-green-950",
  },
  o: {
    titre: "À vérifier ou en petite quantité",
    icone: "!",
    carte: "border-amber-600/50 bg-amber-50",
    pastille: "bg-amber-200 text-amber-950",
  },
  r: {
    titre: "À éviter",
    icone: "✕",
    carte: "border-red-700/40 bg-red-50",
    pastille: "bg-red-200 text-red-950",
  },
};

export default function Verificateur({ disponibles }: { disponibles: SituationId[] }) {
  const [situation, setSituation] = useState<SituationId>(disponibles[0]);
  const [recherche, setRecherche] = useState("");

  const info = situations.find((s) => s.id === situation)!;

  const { resultats, approx } = useMemo(() => {
    const q = normaliser(recherche);
    if (!q) return { resultats: [], approx: false };
    const base = aliments;
    const exact = base
      .filter((a) => !q || normaliser(a.nom).includes(q) || (a.mots ?? []).some((m) => normaliser(m).includes(q)))
      .sort((x, y) => x.nom.localeCompare(y.nom, "fr"));
    if (exact.length > 0) return { resultats: exact, approx: false };
    return { resultats: trouver(base, recherche).slice(0, 5), approx: true };
  }, [recherche]);

  return (
    <div className="mt-6">
      {disponibles.length > 1 && (
        <div role="tablist" aria-label="Ma situation" className="flex flex-wrap gap-2">
          {disponibles.map((id) => {
            const s = situations.find((x) => x.id === id)!;
            const actif = id === situation;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={actif}
                onClick={() => setSituation(id)}
                className={`rounded-full border px-4 py-3 text-base font-semibold ${
                  actif ? "border-sauge bg-sauge text-white" : "border-sauge text-sauge"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      )}
      {disponibles.length === 1 && <p className="text-lg font-semibold text-sauge">{info.label}</p>}

      <p className="mt-3 text-sm leading-relaxed text-brun/80">{info.aide}</p>
      <label htmlFor="recherche" className="mt-5 block font-semibold">
        Quel aliment veux-tu vérifier ?
      </label>
      <input
        id="recherche"
        type="search"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        placeholder="Ex. : pain, oignon, yaourt…"
        className="mt-2 w-full rounded-2xl border border-sauge/40 bg-white px-4 py-3 text-lg"
      />

      {recherche.trim() !== "" && (
        <p role="status" className="mt-4 text-sm text-brun/70">
          {resultats.length} aliment{resultats.length > 1 ? "s" : ""}
        </p>
      )}

      {approx && resultats.length > 0 && (
        <p className="mt-2 rounded-2xl bg-white px-4 py-3 font-semibold text-sauge">
          Je n&rsquo;ai pas trouvé « {recherche} ». Tu cherchais peut-être :
        </p>
      )}

      <ul className="mt-2 space-y-3">
        {resultats.map((a) => {
          const [v, note] = a[situation];
          const st = style[v];
          return (
            <li key={a.nom} className={`rounded-2xl border px-5 py-4 ${st.carte}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold leading-snug">{a.nom}</p>
                  <p className="text-sm text-brun/70">{a.categorie}</p>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${st.pastille}`}>
                  <span aria-hidden="true">{st.icone} </span>
                  {st.titre}
                </span>
              </div>
              <p className="mt-2 leading-relaxed">{note}</p>
            </li>
          );
        })}
        {recherche.trim() !== "" && resultats.length === 0 && (
          <li className="rounded-2xl border border-brun/20 bg-white px-5 py-4 leading-relaxed">
            Je ne connais pas encore cet aliment. Vérifie son étiquette et demande conseil à ton médecin ou à ton
            diététicien.
          </li>
        )}
      </ul>

      <Scanner situation={situation} />
    </div>
  );
}
