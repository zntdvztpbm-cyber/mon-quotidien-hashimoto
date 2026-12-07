"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { connecterMotDePasse, demanderConnexion, verifierCode, type Etat } from "./actions";
import { rangerClavier } from "../Chargement";

const depart: Etat = { etape: "email", email: "", message: "" };

export default function Connexion() {
  const [etat, envoyer, enCours] = useActionState(demanderConnexion, depart);
  const [erreurCode, valider, enValidation] = useActionState(verifierCode, "");
  const [erreurMdp, connecter, enConnexion] = useActionState(connecterMotDePasse, "");
  const [parCode, setParCode] = useState(false);
  const [voir, setVoir] = useState(false);
  // Remplissage automatique (Face ID, trousseau) : quand l'e-mail et le mot de passe arrivent d'un coup,
  // la connexion part toute seule, comme si on avait touché « Me connecter ». Une saisie au clavier, elle, ne déclenche rien.
  const formMdp = useRef<HTMLFormElement>(null);
  const dejaEnvoye = useRef(false);
  useEffect(() => {
    if (parCode) return;
    let avant = 0;
    const t = window.setInterval(() => {
      const f = formMdp.current;
      if (!f || dejaEnvoye.current) return;
      const mdp = (f.elements.namedItem("motdepasse") as HTMLInputElement | null)?.value ?? "";
      const mail = (f.elements.namedItem("email") as HTMLInputElement | null)?.value ?? "";
      const champMdp = f.elements.namedItem("motdepasse") as HTMLInputElement | null;
      // Safari marque les champs remplis par Face ID ou le trousseau (fond jaune) : on s'en sert aussi pour les repérer.
      let rempliAuto = false;
      try {
        rempliAuto = !!champMdp && (champMdp.matches(":-webkit-autofill") || champMdp.matches(":autofill"));
      } catch {}
      if (/.+@.+\..+/.test(mail) && ((avant === 0 && mdp.length >= 6) || (rempliAuto && mdp.length > 0))) {
        dejaEnvoye.current = true;
        rangerClavier();
        f.requestSubmit();
      }
      avant = mdp.length;
    }, 250);
    return () => clearInterval(t);
  }, [parCode]);
  useEffect(() => {
    if (erreurMdp) dejaEnvoye.current = false;
  }, [erreurMdp]);
  const champ = "mt-2 block w-full rounded-2xl border border-sauge/40 bg-white px-5 py-4 text-lg";

  if (!parCode)
    return (
      <main className="mx-auto max-w-xl px-6 pb-16 pt-12">
        <a href="/" className="text-sm font-semibold text-sauge underline">
          ← Retour
        </a>
        <h1 className="mt-4 font-titre text-3xl font-bold leading-tight">Se connecter</h1>
        <form ref={formMdp} action={connecter} className="mt-6 space-y-5">
          <label className="block text-lg font-semibold">
            Adresse e-mail
            <input name="email" type="email" required autoComplete="email" inputMode="email" className={champ} />
          </label>
          <label className="block text-lg font-semibold">
            Mot de passe
            <span className="relative mt-2 block">
              <input name="motdepasse" type={voir ? "text" : "password"} required autoComplete="current-password" className={champ.replace("mt-2 ", "") + " pr-14"} />
              <button type="button" onClick={() => setVoir(!voir)} aria-label={voir ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="absolute inset-y-0 right-3 flex items-center px-2 text-brun/60">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                  {!voir && <path d="M4 4l16 16" />}
                </svg>
              </button>
            </span>
          </label>
          <button type="submit" disabled={enConnexion} className="block w-full rounded-full bg-sauge px-6 py-4 text-lg font-semibold text-white disabled:opacity-60">
            {enConnexion ? "Connexion…" : "Me connecter"}
          </button>
          {erreurMdp && (
            <p role="alert" className="leading-relaxed text-terracotta">
              {erreurMdp}
            </p>
          )}
        </form>
        <button type="button" onClick={() => setParCode(true)} className="mt-6 block w-full text-center font-semibold text-sauge underline">
          Mot de passe oublié ou pas encore de mot de passe ? Recevoir un code par e-mail
        </button>
        <p className="mt-10 text-center text-sm leading-relaxed">
          Pas encore de compte ?{" "}
          <a href="/inscription" className="font-semibold text-sauge underline">
            Je m&rsquo;inscris
          </a>
        </p>
      </main>
    );

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-12">
      <h1 className="font-titre text-3xl font-bold leading-tight">Recevoir un code</h1>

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
        <button type="button" onClick={() => setParCode(false)} className="text-sauge underline">
          Me connecter avec mon mot de passe
        </button>
      </p>
    </main>
  );
}
