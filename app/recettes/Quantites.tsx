"use client";

import { useState } from "react";

export type Version = { label: string; kcal: number; ingredients: string[]; portion?: string };

// Ingrédients et calories d'une recette. Pour les repas, un petit choix Déjeuner / Dîner adapte les quantités.
export default function Quantites({ versions }: { versions: Version[] }) {
  const [i, setI] = useState(0);
  const v = versions[i] ?? versions[0];
  return (
    <div className="mt-2">
      {versions.length > 1 && (
        <div role="group" aria-label="Quantités pour" className="mb-2 inline-flex rounded-full border border-sauge/40 bg-white p-1 text-sm">
          {versions.map((x, n) => (
            <button
              key={x.label}
              type="button"
              aria-pressed={n === i}
              onClick={() => setI(n)}
              className={`min-h-9 rounded-full px-4 font-semibold ${n === i ? "bg-sauge text-white" : "text-sauge"}`}
            >
              {x.label}
            </button>
          ))}
        </div>
      )}
      <p className="text-sm text-brun/70">{v.portion ?? `Environ ${v.kcal} kcal`}</p>
      <ul className="mt-1 list-inside list-disc leading-relaxed">
        {v.ingredients.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  );
}
