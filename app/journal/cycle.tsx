"use client";

import { useActionState, useState } from "react";
import { enregistrerCycle } from "./cycle-actions";
import { FLUX, SYMPTOMES } from "./cycle-donnees";

export default function Cycle({ jour, regles, flux, symptomes }: { jour: string; regles: boolean; flux: number | null; symptomes: string[] }) {
  const [message, action, enCours] = useActionState(enregistrerCycle, "");
  const [avecRegles, setAvecRegles] = useState(regles);

  return (
    <form action={action} className="mt-4 space-y-4">
      <input type="hidden" name="jour" value={jour} />
      <label className="flex cursor-pointer items-center gap-4 rounded-2xl border border-sauge/40 bg-white px-5 py-4 text-lg">
        <input
          type="checkbox"
          name="regles"
          value="oui"
          checked={avecRegles}
          onChange={(e) => setAvecRegles(e.target.checked)}
          className="h-6 w-6 accent-sauge"
        />
        J&rsquo;ai mes menstruations ce jour-là
      </label>

      {avecRegles && (
        <fieldset>
          <legend className="font-semibold">Flux</legend>
          <div className="mt-2 flex gap-2">
            {FLUX.map((f) => (
              <label key={f.valeur} className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-sauge/40 bg-white px-3 py-3">
                <input type="radio" name="flux" value={f.valeur} defaultChecked={flux === f.valeur} className="h-5 w-5 accent-sauge" />
                {f.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="font-semibold">Ce que tu ressens</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SYMPTOMES.map((s) => (
            <label key={s.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-sauge/40 bg-white px-4 py-2">
              <input type="checkbox" name="symptome" value={s.id} defaultChecked={symptomes.includes(s.id)} className="h-5 w-5 accent-sauge" />
              {s.label}
            </label>
          ))}
        </div>
      </fieldset>

      <button type="submit" disabled={enCours} className="block w-full rounded-full bg-sauge px-6 py-4 text-lg font-semibold text-white disabled:opacity-50">
        {enCours ? "Enregistrement…" : "Enregistrer mon cycle"}
      </button>
      {message && (
        <p role="status" className="text-center font-semibold text-sauge">
          {message}
        </p>
      )}
    </form>
  );
}
