"use client";

import { useMemo, useState } from "react";
import { aliments, categories, normaliser, situations, type SituationId, type Verdict } from "./avis";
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
  const [categorie, setCategorie] = useState<string>("");
  const [filtre, setFiltre] = useState<Verdict | "">("");

  const info = situations.find((s) => s.id === situation)!;

  const { resultats, approx } = useMemo(() => {
    const q = normaliser(recherche);
    const base = aliments
      .filter((a) => !categorie || a.categorie === categorie)
      .filter((a) => !filtre || a[situation][0] === filtre);
    const exact = base
      .filter((a) => !q || normaliser(a.nom).includes(q) || (a.mots ?? []).some((m) => normaliser(m).includes(q)))
      .sort((x, y) => x.nom.localeCompare(y.nom, "fr"));
    if (exact.length > 0 || !q) return { resultats: exact, approx: false };
    return { resultats: trouver(base, recherche).slice(0, 5), approx: true };
  }, [recherche, categorie, filtre, situation]);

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
      <Scanner situation={situation} />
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

      <div className="mt-4 flex flex-wrap gap-2" aria-label="Filtrer par résultat">
        {(["", "v", "o", "r"] as const).map((f) => {
          const actif = filtre === f;
          return (
            <button
              key={f || "tous"}
              onClick={() => setFiltre(f)}
              aria-pressed={actif}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                actif ? "border-sauge bg-sauge text-white" : "border-sauge/50 text-sauge"
              }`}
            >
              {f === "" ? "Tous" : `${style[f].icone} ${f === "v" ? "Compatibles" : f === "o" ? "À vérifier" : "À éviter"}`}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-2" aria-label="Filtrer par catégorie">
        <button
          onClick={() => setCategorie("")}
          aria-pressed={categorie === ""}
          className={`rounded-full border px-3 py-1.5 text-sm ${
            categorie === "" ? "border-brun bg-brun text-white" : "border-brun/30"
          }`}
        >
          Toutes catégories
        </button>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategorie(c === categorie ? "" : c)}
            aria-pressed={categorie === c}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              categorie === c ? "border-brun bg-brun text-white" : "border-brun/30"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <p role="status" className="mt-5 text-sm text-brun/70">
        {resultats.length} aliment{resultats.length > 1 ? "s" : ""}
      </p>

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
                <p className="text-lg font-semibold leading-snug">{a.nom}</p>
                <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${st.pastille}`}>
                  <span aria-hidden="true">{st.icone} </span>
                  {st.titre}
                </span>
              </div>
              <p className="mt-2 leading-relaxed">{note}</p>
            </li>
          );
        })}
        {resultats.length === 0 && (
          <li className="rounded-2xl border border-brun/20 bg-white px-5 py-4 leading-relaxed">
            Je ne connais pas encore cet aliment. Vérifie son étiquette et demande conseil à ton médecin ou à ton
            diététicien.
          </li>
        )}
      </ul>
    </div>
  );
}
