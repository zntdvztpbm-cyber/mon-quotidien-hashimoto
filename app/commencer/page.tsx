"use client";

import { useEffect, useState } from "react";
import { maladiesChoix, regimes, gGenes, besoins, phasesHashimoto, recettesPour } from "../app/donnees";

type Cle = "maladie" | "phase" | "regime" | "gene" | "besoin";
type Reponses = Partial<Record<Cle, string[]>>;
type Question = { cle: Cle; titre: string; aide?: string; multiple: boolean; options: { id: string; label: string }[] };

const toutes: Question[] = [
  { cle: "maladie", titre: "Quelle est ta situation ?", multiple: false, options: maladiesChoix.map((m) => ({ id: m.id, label: m.label })) },
  { cle: "phase", titre: "Où en est ta thyroïde en ce moment ?", aide: "Avec Hashimoto, la thyroïde peut fonctionner normalement, ralentir, ou passer par une courte phase où elle s'emballe. Ton dernier bilan sanguin ou ton médecin peuvent te le dire.", multiple: false, options: phasesHashimoto.map((p) => ({ id: p.id, label: p.label })) },
  { cle: "regime", titre: "As-tu un régime alimentaire spécifique ?", aide: "Tu peux en choisir plusieurs.", multiple: true, options: regimes.map((r) => ({ id: r.id as string, label: r.label })) },
  { cle: "gene", titre: "Qu’est-ce qui te pèse le plus au quotidien ?", aide: "Tu peux en choisir plusieurs.", multiple: true, options: gGenes.map((g) => ({ id: g.id, label: g.label })) },
  { cle: "besoin", titre: "De quoi aurais-tu le plus besoin ?", aide: "Tu peux en choisir plusieurs.", multiple: true, options: besoins.map((b) => ({ id: b.id, label: b.label })) },
];

function liste(mots: string[]) {
  if (mots.length <= 1) return mots.join("");
  return mots.slice(0, -1).join(", ") + " et " + mots[mots.length - 1];
}

export default function Commencer() {
  const [etape, setEtape] = useState(0);
  const [rep, setRep] = useState<Reponses>({});
  const [coches, setCoches] = useState<string[]>([]);

  const questions = toutes.filter((q) => q.cle !== "phase" || rep.maladie?.[0] === "hashimoto");
  const total = questions.length;

  function aller(n: number) {
    setEtape(n);
    setCoches(questions[n] ? rep[questions[n].cle] ?? [] : []);
  }

  function valider(ids: string[]) {
    const q = questions[etape];
    const suivant: Reponses = { ...rep, [q.cle]: ids };
    if (q.cle === "maladie" && ids[0] !== "hashimoto") delete suivant.phase;
    setRep(suivant);
    const prochaines = toutes.filter((x) => x.cle !== "phase" || suivant.maladie?.[0] === "hashimoto");
    const n = etape + 1;
    setEtape(n);
    setCoches(prochaines[n] ? suivant[prochaines[n].cle] ?? [] : []);
  }

  function cocher(id: string) {
    if (id === "aucun") return setCoches(coches.includes("aucun") ? [] : ["aucun"]);
    const sans = coches.filter((c) => c !== "aucun");
    setCoches(sans.includes(id) ? sans.filter((c) => c !== id) : [...sans, id]);
  }

  const maladie = maladiesChoix.find((m) => m.id === rep.maladie?.[0]);

  // Mémorise la maladie choisie pour l'aperçu de l'appli (onglets visibles avant paiement).
  useEffect(() => {
    if (maladie) document.cookie = `alliee_maladie=${maladie.id}; path=/; max-age=2592000; samesite=lax`;
  }, [maladie]);
  const phase = phasesHashimoto.find((p) => p.id === rep.phase?.[0]);
  const regs = regimes.filter((r) => rep.regime?.includes(r.id));
  const genes = gGenes.filter((g) => rep.gene?.includes(g.id));
  const besoinsChoisis = besoins.filter((b) => rep.besoin?.includes(b.id));

  if (etape >= total && maladie && regs.length && genes.length && besoinsChoisis.length) {
    const idsRegimes = regs.map((r) => r.id);
    const compatibles = recettesPour(idsRegimes, maladie.id);
    const offerte = compatibles[0];
    const autres = compatibles.length - 1;
    const sansRegime = idsRegimes.includes("aucun");
    const params = new URLSearchParams({ maladie: maladie.id, regime: idsRegimes.join(",") });
    if (phase) params.set("phase", phase.id);

    return (
      <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
        <h1 className="font-titre text-3xl font-bold leading-tight">Voilà ton plan, prêt.</h1>
        <p className="mt-4 text-lg leading-relaxed">
          Voilà ce que je retiens : {maladie.phrase}
          {phase?.phrase ? ` (${phase.phrase})` : ""}, {sansRegime ? "sans régime particulier" : `avec une alimentation ${liste(regs.map((r) => r.phrase))}`}.
          Ce qui te pèse le plus : {liste(genes.map((g) => g.phrase))}. Tu aimerais {liste(besoinsChoisis.map((b) => b.phrase))}.
        </p>

        <section className="mt-8 border-y border-sauge/30 py-6">
          <h2 className="font-titre text-xl font-semibold text-sauge">Le savais-tu ?</h2>
          <div className="mt-2 space-y-4">
            {genes.map((g) => (
              <div key={g.id}>
                {genes.length > 1 && <h3 className="font-semibold">{g.label}</h3>}
                <p className="mt-1 text-lg leading-relaxed">{g.carte}</p>
              </div>
            ))}
          </div>
        </section>

        {offerte ? (
          <section className="mt-8">
            <h2 className="font-titre text-xl font-semibold text-sauge">Ta première recette, offerte</h2>
            <h3 className="mt-2 text-lg font-semibold">{offerte.titre}</h3>
            <ul className="mt-2 list-inside list-disc leading-relaxed">
              {offerte.ingredients.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
            <p className="mt-3 leading-relaxed">
              <span className="font-semibold">Pourquoi cette association : </span>
              {offerte.astuce}
            </p>
          </section>
        ) : (
          <p className="mt-8 rounded-2xl bg-sauge/10 px-5 py-4 leading-relaxed">
            De nouvelles recettes compatibles avec tous tes régimes arrivent : en attendant, « Puis-je manger ça ? » et le
            menu « mon frigo » t&rsquo;aident à composer tes repas.
          </p>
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
          href={`/offre?${params.toString()}`}
          className="mt-8 block rounded-full bg-terracotta px-6 py-4 text-center text-lg font-semibold text-white"
        >
          Voir l’accès complet
        </a>
        <a href="/espace" className="mt-3 block rounded-full border-2 border-sauge px-6 py-4 text-center text-lg font-semibold text-sauge">
          Explorer l’appli d’abord
        </a>
        <button
          onClick={() => {
            setRep({});
            setCoches([]);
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
        Question {Math.min(etape, total - 1) + 1} sur {total}
      </p>
      <div className="mt-2 h-2 rounded-full bg-sauge/20">
        <div className="h-2 rounded-full bg-sauge" style={{ width: `${((Math.min(etape, total - 1) + 1) / total) * 100}%` }} />
      </div>

      <h1 className="mt-8 font-titre text-3xl font-bold leading-tight">{q.titre}</h1>
      {q.aide && <p className="mt-3 leading-relaxed text-brun/80">{q.aide}</p>}

      <div className="mt-6 flex flex-col gap-3">
        {q.options.map((o) => {
          const choisi = coches.includes(o.id);
          return (
            <button
              key={o.id}
              onClick={() => (q.multiple ? cocher(o.id) : valider([o.id]))}
              aria-pressed={q.multiple ? choisi : undefined}
              className={`flex w-full items-center gap-3 rounded-2xl border px-5 py-4 text-left text-lg focus-visible:outline-2 focus-visible:outline-sauge ${
                choisi ? "border-sauge bg-sauge/10 font-semibold" : "border-sauge/40 active:bg-sauge/10"
              }`}
            >
              {q.multiple && (
                <span
                  aria-hidden="true"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${choisi ? "border-sauge bg-sauge text-white" : "border-sauge/50"}`}
                >
                  {choisi ? "✓" : ""}
                </span>
              )}
              {o.label}
            </button>
          );
        })}
      </div>

      {q.multiple && (
        <button
          onClick={() => valider(coches)}
          disabled={coches.length === 0}
          className="mt-6 block w-full rounded-full bg-sauge px-6 py-4 text-center text-lg font-semibold text-white disabled:opacity-40"
        >
          Continuer
        </button>
      )}

      {etape > 0 && (
        <button onClick={() => aller(etape - 1)} className="mt-4 py-2 text-sauge underline">
          Retour
        </button>
      )}
    </main>
  );
}
