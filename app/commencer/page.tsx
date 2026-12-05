"use client";

import { useState } from "react";
import { maladiesChoix, regimes, gGenes, besoins, recettesPour } from "../app/donnees";

type Reponses = { maladie?: string; regime?: string; gene?: string; besoin?: string };

const questions = [
  { cle: "maladie" as const, titre: "Quelle est ta situation ?", options: maladiesChoix.map((m) => ({ id: m.id, label: m.label })) },
  { cle: "regime" as const, titre: "As-tu un régime alimentaire spécifique ?", options: regimes.map((r) => ({ id: r.id as string, label: r.label })) },
  { cle: "gene" as const, titre: "Qu’est-ce qui te pèse le plus au quotidien ?", options: gGenes.map((g) => ({ id: g.id, label: g.label })) },
  { cle: "besoin" as const, titre: "De quoi aurais-tu le plus besoin ?", options: besoins.map((b) => ({ id: b.id, label: b.label })) },
];

export default function Commencer() {
  const [etape, setEtape] = useState(0);
  const [rep, setRep] = useState<Reponses>({});
  const total = questions.length;

  function choisir(id: string) {
    const suivant: Reponses = { ...rep };
    suivant[questions[etape].cle] = id;
    setRep(suivant);
    setEtape(etape + 1);
  }

  const maladie = maladiesChoix.find((m) => m.id === rep.maladie);
  const regime = regimes.find((r) => r.id === rep.regime);
  const gene = gGenes.find((g) => g.id === rep.gene);
  const besoin = besoins.find((b) => b.id === rep.besoin);

  if (etape === total && maladie && regime && gene && besoin) {
    const compatibles = recettesPour(rep.regime, rep.maladie);
    const offerte = compatibles[0];
    const autres = compatibles.length - 1;

    return (
      <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
        <h1 className="font-titre text-3xl font-bold leading-tight">Voilà ton plan, prêt.</h1>
        <p className="mt-4 text-lg leading-relaxed">
          Voilà ce que je retiens : {maladie.phrase}, {regime.phrase}, ce qui te pèse le plus, c’est {gene.phrase}, et tu
          aimerais {besoin.phrase}.
        </p>

        <section className="mt-8 border-y border-sauge/30 py-6">
          <h2 className="font-titre text-xl font-semibold text-sauge">Le savais-tu ?</h2>
          <p className="mt-2 text-lg leading-relaxed">{gene.carte}</p>
        </section>

        {offerte && (
          <section className="mt-8">
            <h2 className="font-titre text-xl font-semibold text-sauge">Ta première recette, offerte</h2>
            <h3 className="mt-2 text-lg font-semibold">{offerte.titre}</h3>
            <ul className="mt-2 list-inside list-disc leading-relaxed">
              {offerte.ingredients.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
            <p className="mt-3 leading-relaxed">
              <span className="font-semibold">L’astuce absorption : </span>
              {offerte.astuce}
            </p>
          </section>
        )}

        <section className="mt-10">
          <h2 className="font-titre text-xl font-semibold text-sauge">La suite de ton accès</h2>
          <ul className="mt-2 divide-y divide-sauge/30 border-y border-sauge/30">
            {autres > 0 && (
              <li className="flex justify-between gap-4 py-3">
                <span>
                  {autres} autre{autres > 1 ? "s" : ""} recette{autres > 1 ? "s" : ""} pour ton régime
                </span>
                <span className="text-sm text-brun/60">Verrouillé</span>
              </li>
            )}
            <li className="flex justify-between gap-4 py-3">
              <span>« Puis-je manger ça ? » avec scan de code-barres</span>
              <span className="text-sm text-brun/60">Verrouillé</span>
            </li>
            <li className="flex justify-between gap-4 py-3">
              <span>Ton journal de bord, sans limite</span>
              <span className="text-sm text-brun/60">Verrouillé</span>
            </li>
            <li className="flex justify-between gap-4 py-3">
              <span>Toutes les cartes « Le savais-tu ? »</span>
              <span className="text-sm text-brun/60">Verrouillé</span>
            </li>
          </ul>
        </section>

        <a
          href={`/offre?regime=${rep.regime}&maladie=${rep.maladie}`}
          className="mt-8 block rounded-full bg-terracotta px-6 py-4 text-center text-lg font-semibold text-white"
        >
          Voir l’accès complet
        </a>
        <button
          onClick={() => {
            setRep({});
            setEtape(0);
          }}
          className="mt-4 block w-full py-2 text-center text-sauge underline"
        >
          Recommencer
        </button>
        <p className="mt-10 text-sm leading-relaxed text-brun/70">Ce contenu ne remplace pas le suivi de ton médecin.</p>
      </main>
    );
  }

  const q = questions[Math.min(etape, total - 1)];

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      <p className="text-sm">
        Question {etape + 1} sur {total}
      </p>
      <div className="mt-2 h-2 rounded-full bg-sauge/20">
        <div className="h-2 rounded-full bg-sauge" style={{ width: `${((etape + 1) / total) * 100}%` }} />
      </div>

      <h1 className="mt-8 font-titre text-3xl font-bold leading-tight">{q.titre}</h1>

      <div className="mt-6 flex flex-col gap-3">
        {q.options.map((o) => (
          <button
            key={o.id}
            onClick={() => choisir(o.id)}
            className="w-full rounded-2xl border border-sauge/40 px-5 py-4 text-left text-lg active:bg-sauge/10 focus-visible:outline-2 focus-visible:outline-sauge"
          >
            {o.label}
          </button>
        ))}
      </div>

      {etape > 0 && (
        <button onClick={() => setEtape(etape - 1)} className="mt-6 py-2 text-sauge underline">
          Retour
        </button>
      )}
    </main>
  );
}
