"use client";

import { useActionState } from "react";
import { demanderConnexion, verifierCode, type Etat } from "./actions";

const depart: Etat = { etape: "email", email: "", message: "" };

export default function Connexion() {
  const [etat, envoyer, enCours] = useActionState(demanderConnexion, depart);
  const [erreurCode, valider, enValidation] = useActionState(verifierCode, "");

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-12">
      <h1 className="font-titre text-3xl font-bold leading-tight">Retrouve ton plan</h1>

      {etat.etape === "email" ? (
        <form action={envoyer} className="mt-6">
          <label htmlFor="email" className="block text-lg font-semibold">
            Ton adresse email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            defaultValue={etat.email}
            className="mt-2 block w-full rounded-2xl border border-sauge/40 bg-white px-5 py-4 text-lg"
          />
          <button
            type="submit"
            disabled={enCours}
            className="mt-5 block w-full rounded-full bg-terracotta px-6 py-4 text-lg font-semibold text-white disabled:opacity-60"
          >
            {enCours ? "Envoi en cours…" : "Recevoir mon accès"}
          </button>
          {etat.message && (
            <p role="alert" className="mt-4 leading-relaxed">
              {etat.message}
            </p>
          )}
        </form>
      ) : (
        <div className="mt-6">
          <p className="text-lg leading-relaxed">{etat.message}</p>
          <p className="mt-3 leading-relaxed">
            Ouvre le message sur cet appareil et appuie sur le lien. Si tu as reçu un code, saisis-le ci-dessous.
          </p>
          <form action={valider} className="mt-6">
            <input type="hidden" name="email" value={etat.email} />
            <label htmlFor="code" className="block text-lg font-semibold">
              Ton code
            </label>
            <input
              id="code"
              name="code"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              className="mt-2 block w-full rounded-2xl border border-sauge/40 bg-white px-5 py-4 text-lg tracking-widest"
            />
            <button
              type="submit"
              disabled={enValidation}
              className="mt-5 block w-full rounded-full bg-terracotta px-6 py-4 text-lg font-semibold text-white disabled:opacity-60"
            >
              {enValidation ? "Vérification…" : "Valider"}
            </button>
            {erreurCode && (
              <p role="alert" className="mt-4 leading-relaxed">
                {erreurCode}
              </p>
            )}
          </form>
        </div>
      )}

      <p className="mt-10 text-sm leading-relaxed">
        Pas encore abonnée ?{" "}
        <a href="/commencer" className="text-sauge underline">
          Commence gratuitement
        </a>
      </p>
    </main>
  );
}
