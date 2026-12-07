"use client";
// Aperçu avant paiement : la visiteuse voit tout, mais dès qu'elle touche une fonction,
// une fenêtre lui propose de se connecter, de s'inscrire ou de passer.
import { useEffect, useRef, useState, type SyntheticEvent } from "react";

// Repère posé à la connexion : « gratuit » pour un compte sans abonnement (textes adaptés : passer à l'accès complet).
function useMembreGratuit() {
  const [gratuit, setGratuit] = useState(false);
  useEffect(() => setGratuit(/(?:^|; )alliee_membre=gratuit/.test(document.cookie)), []);
  return gratuit;
}

export function Bandeau() {
  const gratuit = useMembreGratuit();
  if (gratuit)
    return (
      <div className="mb-6 rounded-2xl bg-sauge/10 px-5 py-4 leading-relaxed">
        <p>
          <strong>Tu es en accès gratuit.</strong> Regarde tout ce que tu veux : pour utiliser les fonctions, passe à
          l&rsquo;accès complet.
        </p>
        <p className="mt-2 font-semibold">
          <a href="/plan" className="text-sauge underline">
            Voir mon plan et l&rsquo;accès complet
          </a>
        </p>
      </div>
    );
  return (
    <div className="mb-6 rounded-2xl bg-sauge/10 px-5 py-4 leading-relaxed">
      <p>
        <strong>Tu découvres Alliée en aperçu.</strong> Regarde tout ce que tu veux : pour utiliser les fonctions, il
        faut un compte.
      </p>
      <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-semibold">
        <a href="/inscription" className="text-sauge underline">
          Je m&rsquo;inscris
        </a>
        <a href="/connexion" className="text-sauge underline">
          J&rsquo;ai déjà un compte
        </a>
      </p>
    </div>
  );
}

export default function Verrou({ actif, children }: { actif: boolean; children: React.ReactNode }) {
  const [ouvert, setOuvert] = useState(false);

  if (!actif) return <>{children}</>;

  function bloquer(e: SyntheticEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (e.target instanceof HTMLElement) e.target.blur();
    setOuvert(true);
  }

  return (
    <>
      <div
        onClickCapture={bloquer}
        onFocusCapture={(e) => {
          const t = e.target as HTMLElement;
          if (["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) bloquer(e);
        }}
        onKeyDownCapture={(e) => (e.key === "Enter" || e.key === " ") && bloquer(e)}
        onSubmitCapture={bloquer}
      >
        {children}
      </div>

      {ouvert && <FenetreAcces fermer={() => setOuvert(false)} />}
    </>
  );
}

// Fenêtre « accès complet » : se connecter / s'inscrire, ou, pour un compte gratuit, voir son plan et s'abonner.
export function FenetreAcces({ fermer }: { fermer: () => void }) {
  const gratuit = useMembreGratuit();
  const bouton = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    bouton.current?.focus();
    const echap = (e: KeyboardEvent) => e.key === "Escape" && fermer();
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [fermer]);
  return (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-brun/40 p-4 sm:items-center" onClick={fermer}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="verrou-titre"
            className="w-full max-w-md rounded-3xl bg-creme p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="verrou-titre" className="font-titre text-2xl font-bold">
              {gratuit ? "Cette fonctionnalité fait partie de l’accès complet" : "Connecte-toi pour utiliser cette fonctionnalité"}
            </h2>
            <p className="mt-2 leading-relaxed text-brun/80">Tu peux continuer à regarder l&rsquo;appli librement.</p>
            {gratuit ? (
              <a ref={bouton} href="/plan" className="mt-5 block rounded-full bg-sauge px-6 py-4 text-center text-lg font-semibold text-white">
                Voir mon plan et l&rsquo;accès complet
              </a>
            ) : (
              <>
                <a ref={bouton} href="/connexion" className="mt-5 block rounded-full bg-sauge px-6 py-4 text-center text-lg font-semibold text-white">
                  Me connecter
                </a>
                <p className="mt-4 text-center text-sm text-brun/70">Pas encore inscrite ?</p>
                <a href="/inscription" className="mt-1 block rounded-full border-2 border-sauge px-6 py-4 text-center text-lg font-semibold text-sauge">
                  Je m&rsquo;inscris
                </a>
              </>
            )}
            <button type="button" onClick={fermer} className="mt-3 block w-full py-3 text-center text-brun/70 underline">
              Passer
            </button>
          </div>
        </div>
  );
}
