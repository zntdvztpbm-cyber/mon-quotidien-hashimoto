"use client";

import { useActionState, useEffect, useRef } from "react";
import { envoyerMessage } from "../actions";

// Zone d'écriture fixée au-dessus de la barre d'onglets ; descend au dernier message à l'ouverture.
export default function Ecrire({ a }: { a: string }) {
  const [etat, envoyer, enCours] = useActionState(envoyerMessage, { ok: false, message: "" });
  const formulaire = useRef<HTMLFormElement>(null);
  useEffect(() => {
    window.scrollTo(0, document.body.scrollHeight);
  }, []);
  useEffect(() => {
    if (etat.ok) {
      formulaire.current?.reset();
      setTimeout(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }), 100);
    }
  }, [etat]);
  return (
    <form ref={formulaire} action={envoyer} data-sans-chargement className="fixed inset-x-0 bottom-[calc(3.6rem+env(safe-area-inset-bottom))] z-30 border-t border-sauge/20 bg-creme/95 px-4 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-xl items-end gap-2">
        <input type="hidden" name="a" value={a} />
        <textarea
          name="texte"
          rows={1}
          maxLength={1000}
          required
          placeholder="Ton message"
          aria-label="Ton message"
          className="max-h-32 min-h-12 flex-1 resize-none rounded-3xl border border-sauge/40 bg-white px-4 py-3 text-base"
        />
        <button disabled={enCours} className="h-12 shrink-0 rounded-full bg-sauge px-5 font-semibold text-white disabled:opacity-60">
          Envoyer
        </button>
      </div>
      {etat.message && <p className="mx-auto mt-2 max-w-xl text-sm text-terracotta">{etat.message}</p>}
    </form>
  );
}
