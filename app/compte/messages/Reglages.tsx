"use client";

import { useEffect, useState } from "react";
import { CLE_FOND, CLE_SONNERIE, FONDS, SONNERIES, jouerSonnerie } from "@/lib/reglages-messages";

export default function Reglages() {
  const [son, setSon] = useState("douce");
  const [fond, setFond] = useState("creme");
  useEffect(() => {
    try {
      setSon(localStorage.getItem(CLE_SONNERIE) ?? "douce");
      setFond(localStorage.getItem(CLE_FOND) ?? "creme");
    } catch {}
  }, []);
  const garder = (cle: string, v: string) => {
    try {
      localStorage.setItem(cle, v);
    } catch {}
  };

  return (
    <>
      <section className="mt-8">
        <h2 className="font-titre text-xl font-semibold text-sauge">Sonnerie des nouveaux messages</h2>
        <p className="mt-1 text-sm leading-relaxed text-brun/70">Touche une sonnerie pour l’écouter et la choisir. Elle retentit quand un message arrive et que l’appli est ouverte.</p>
        <div className="mt-3 divide-y divide-sauge/20 overflow-hidden rounded-2xl border border-sauge/30 bg-white">
          {SONNERIES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSon(s.id);
                garder(CLE_SONNERIE, s.id);
                jouerSonnerie(s.id);
              }}
              className="flex w-full items-center justify-between px-5 py-4 text-left text-lg"
            >
              <span>{s.label}</span>
              {son === s.id && (
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-sauge" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-label="Choisie">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              )}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-titre text-xl font-semibold text-sauge">Fond des discussions</h2>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {FONDS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFond(f.id);
                garder(CLE_FOND, f.id);
              }}
              aria-pressed={fond === f.id}
              className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-2 ${fond === f.id ? "border-sauge" : "border-transparent"}`}
            >
              <span className="block h-24 w-full rounded-xl border border-sauge/20" style={f.style} />
              <span className="text-sm">{f.label}</span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
