"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { enregistrerPassage, supprimerPassage } from "../transit-actions";
import { DETAILS_TRANSIT, FORMES, type Passage } from "../transit-donnees";

function Bouton({ nouveau }: { nouveau: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="mt-6 block w-full rounded-full bg-sauge py-3.5 text-lg font-semibold text-white disabled:opacity-60">
      {pending ? "Enregistrement…" : nouveau ? "Enregistrer" : "Enregistrer les modifications"}
    </button>
  );
}

const maintenant = () => new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" }).format(new Date());

export default function FormulaireTransit({ jour, passage, message, aujourdhui }: { jour: string; passage: Passage | null; message: string; aujourdhui: boolean }) {
  const [erreur, envoyer] = useActionState(enregistrerPassage, "");
  const [heure, setHeure] = useState(passage?.heure ?? "");
  const [forme, setForme] = useState<number | null>(passage?.forme ?? null);
  const [details, setDetails] = useState<string[]>(passage?.details ?? []);
  const [info, setInfo] = useState(message);

  // Nouveau passage : l'heure actuelle (sur le téléphone, au moment où la page s'ouvre).
  useEffect(() => {
    if (!passage && aujourdhui) setHeure(maintenant());
  }, [passage, aujourdhui]);
  useEffect(() => {
    if (!info) return;
    const t = setTimeout(() => setInfo(""), 2200);
    return () => clearTimeout(t);
  }, [info]);

  const basculer = (d: string) => setDetails((l) => (l.includes(d) ? l.filter((x) => x !== d) : [...l, d]));

  return (
    <div data-sans-chargement>
      {info && (
        <p role="status" className="fixed inset-x-4 top-4 z-50 mx-auto max-w-md rounded-xl bg-sauge px-4 py-3 text-center text-white shadow">
          {info}
        </p>
      )}
      <form action={envoyer}>
        <input type="hidden" name="jour" value={jour} />
        <input type="hidden" name="id" value={passage?.id ?? ""} />
        {forme && <input type="hidden" name="forme" value={forme} />}
        {details.map((d) => (
          <input key={d} type="hidden" name="details" value={d} />
        ))}

        <label htmlFor="heure" className="mt-6 block text-lg font-semibold">
          Heure
        </label>
        <div className="mt-2 flex items-center gap-2">
          <input
            id="heure"
            name="heure"
            type="time"
            required
            value={heure}
            onChange={(e) => setHeure(e.target.value)}
            className="h-12 rounded-xl border border-sauge/30 bg-white px-3 text-lg"
          />
          <Link
            href={`/journal/transit?jour=${jour}`}
            aria-label="Ajouter un passage"
            className="flex h-12 w-12 items-center justify-center text-sauge"
          >
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
              <path d="M12 4v16M4 12h16" />
            </svg>
          </Link>
        </div>

        <p className="mt-6 text-lg font-semibold">
          Forme des selles <span className="text-sm font-normal text-brun/60">(facultatif)</span>
        </p>
        <div className="mt-1 space-y-2">
          {FORMES.map((f, i) => {
            const n = i + 1;
            const on = forme === n;
            return (
              <button
                key={n}
                type="button"
                aria-pressed={on}
                onClick={() => setForme(on ? null : n)}
                className={`flex min-h-12 w-full items-center gap-3 rounded-xl border bg-white px-3 py-2 text-left text-base ${
                  on ? "border-2 border-sauge bg-[#eef2ee]" : "border-[#e3dccf]"
                }`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f3dccd] font-semibold text-[#7a3e22]">{n}</span>
                {f}
              </button>
            );
          })}
        </div>

        <p className="mt-6 text-lg font-semibold">
          Détails <span className="text-sm font-normal text-brun/60">(facultatif)</span>
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DETAILS_TRANSIT.map((d) => {
            const on = details.includes(d);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() => basculer(d)}
                className={`min-h-11 rounded-full border px-4 text-base ${on ? "border-sauge bg-sauge text-white" : "border-[#cfc6b6] bg-white"}`}
              >
                {d}
              </button>
            );
          })}
        </div>
        {details.includes("Sang") && (
          <p className="mt-3 rounded-xl bg-[#fbeee6] px-3 py-2 text-[#7a3e22]">Du sang dans les selles doit toujours être signalé à ton médecin.</p>
        )}

        <label htmlFor="note" className="mt-6 block text-lg font-semibold">
          Ce qui s’est passé <span className="text-sm font-normal text-brun/60">(facultatif)</span>
        </label>
        <textarea
          id="note"
          name="note"
          rows={4}
          maxLength={2000}
          defaultValue={passage?.note ?? ""}
          placeholder="Par exemple : après le café, ventre gonflé avant"
          className="mt-2 w-full rounded-2xl border border-sauge/30 bg-white px-4 py-3 text-base"
        />

        {erreur && <p className="mt-3 text-[#a8432b]">{erreur}</p>}
        <Bouton nouveau={!passage} />
      </form>

      {passage && (
        <form action={supprimerPassage} className="mt-3 text-center">
          <input type="hidden" name="jour" value={jour} />
          <input type="hidden" name="id" value={passage.id} />
          <button type="submit" className="min-h-11 text-base text-[#a85a38] underline">
            Supprimer ce passage
          </button>
        </form>
      )}
    </div>
  );
}
