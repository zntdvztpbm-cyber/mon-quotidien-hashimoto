"use client";
// Carte « Hydratation » : un verre = 250 ml. Toucher un verre vide le remplit (avec ceux d'avant),
// toucher un verre plein le vide (avec ceux d'après).
import { useRef, useState } from "react";
import { enregistrerHydratation } from "./hydratation-actions";

const VERRE = 250;

function Verre({ plein }: { plein: boolean }) {
  return (
    <svg viewBox="0 0 24 32" className="h-9 w-7" aria-hidden="true">
      <path d="M3 3h18l-2.2 25.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8z" fill={plein ? "#cfe6fb" : "none"} stroke="#ffffff" strokeWidth="1.8" strokeLinejoin="round" />
      {plein ? (
        <path d="M4.3 11h15.4l-1.6 17.1a1 1 0 0 1-1 .9H6.9a1 1 0 0 1-1-.9z" fill="#ffffff" opacity="0.9" />
      ) : (
        <path d="M12 12v9M7.5 16.5h9" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
      )}
    </svg>
  );
}

export default function Hydratation({ initial, objectif, actif }: { initial: number; objectif: number; actif: boolean }) {
  const [ml, setMl] = useState(initial);
  const [erreur, setErreur] = useState(false);
  const minuterie = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nombre = Math.max(6, Math.ceil(objectif / VERRE));
  const pleins = Math.round(ml / VERRE);

  // Le verre change d'état tout de suite et ne revient jamais en arrière ; l'enregistrement part
  // un court instant après le dernier appui (une seule requête si on touche plusieurs verres d'affilée).
  function toucher(k: number) {
    if (!actif) return;
    const suivant = (k < pleins ? k : k + 1) * VERRE;
    setMl(suivant);
    if (minuterie.current) clearTimeout(minuterie.current);
    minuterie.current = setTimeout(async () => {
      const ok = await enregistrerHydratation(suivant).catch(() => false);
      setErreur(!ok);
    }, 600);
  }

  const atteint = ml >= objectif;
  return (
    <section className="rounded-3xl bg-[#3a76ad] px-5 py-5 text-white">
      <h2 className="text-sm font-semibold">Hydratation</h2>
      <p className="mt-1 font-titre text-4xl font-bold">
        {ml} <span className="text-lg font-semibold">ml</span>
      </p>
      <p className="text-sm">
        Objectif du jour : {(objectif / 1000).toFixed(1).replace(".", ",")} L{atteint ? " : atteint, bravo !" : ""}
      </p>
      <div className="mt-4 flex flex-wrap gap-1">
        {Array.from({ length: nombre }).map((_, k) => (
          <button
            key={k}
            type="button"
            onClick={() => toucher(k)}
            aria-label={k < pleins ? `Retirer le verre ${k + 1}` : `Ajouter un verre (${(k + 1) * VERRE} ml)`}
            className="flex min-h-11 items-center justify-center rounded-lg active:bg-white/15"
          >
            <Verre plein={k < pleins} />
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-white/90">
        Un verre = 250 ml. Eau, tisanes, thé et café comptent ; les boissons sucrées et l&rsquo;alcool, non.
      </p>
      {erreur && <p role="alert" className="mt-2 text-sm font-semibold">Ton dernier verre n&rsquo;a pas pu être enregistré : vérifie ta connexion.</p>}
    </section>
  );
}
