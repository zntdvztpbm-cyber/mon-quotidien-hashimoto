"use client";

import { useEffect, useState } from "react";
import { maladiesChoix, regimes, gGenes, carteGene, besoins, phasesHashimoto, recettesPour } from "../app/donnees";
import { NIVEAUX } from "@/lib/besoins";
import Presentation from "./Presentation";

type Cle = "maladie" | "phase" | "regime" | "gene" | "besoin";
type Reponses = Partial<Record<Cle, string[]>>;
type Question = { cle: Cle; titre: string; aide?: string; multiple: boolean; options: { id: string; label: string }[] };

const toutes: Question[] = [
  { cle: "maladie", titre: "Quelle est ta situation ?", aide: "Tu peux en choisir plusieurs.", multiple: true, options: maladiesChoix.map((m) => ({ id: m.id, label: m.label })) },
  { cle: "phase", titre: "Où en est ta thyroïde en ce moment ?", aide: "Avec Hashimoto ou Basedow, la thyroïde peut fonctionner normalement, ralentir ou s'emballer. Ton dernier bilan sanguin ou ton médecin peuvent te le dire.", multiple: false, options: phasesHashimoto.map((p) => ({ id: p.id, label: p.label })) },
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
  const [presente, setPresente] = useState(false);
  const [rep, setRep] = useState<Reponses>({});
  const [coches, setCoches] = useState<string[]>([]);

  const thyroide = (m?: string[]) => !!m?.some((x) => x === "hashimoto" || x === "basedow");
  const questions = toutes.filter((q) => q.cle !== "phase" || thyroide(rep.maladie));
  const total = questions.length + 1; // + l'étape « profil »
  const [profil, setProfil] = useState({ prenom: "", naissance: "", sexe: "", taille: "", poids: "", nap: "", accord: false });
  const [profilFait, setProfilFait] = useState(false);

  function aller(n: number) {
    setEtape(n);
    setCoches(questions[n] ? rep[questions[n].cle] ?? [] : []);
  }

  function valider(ids: string[]) {
    const q = questions[etape];
    const suivant: Reponses = { ...rep, [q.cle]: ids };
    if (q.cle === "maladie" && !thyroide(ids)) delete suivant.phase;
    setRep(suivant);
    const prochaines = toutes.filter((x) => x.cle !== "phase" || thyroide(suivant.maladie));
    const n = etape + 1;
    setEtape(n);
    setCoches(prochaines[n] ? suivant[prochaines[n].cle] ?? [] : []);
  }

  function cocher(id: string) {
    if (id === "aucun") return setCoches(coches.includes("aucun") ? [] : ["aucun"]);
    const sans = coches.filter((c) => c !== "aucun");
    setCoches(sans.includes(id) ? sans.filter((c) => c !== id) : [...sans, id]);
  }

  const maladiesChoisies = maladiesChoix.filter((m) => rep.maladie?.includes(m.id));
  const maladie = maladiesChoisies[0];

  // Mémorise le parcours sur le téléphone : aperçu de l'appli avant paiement, puis copie dans le compte après paiement.
  useEffect(() => {
    if (!profilFait || !maladie) return;
    const garde = "path=/; max-age=2592000; samesite=lax";
    document.cookie = `alliee_maladie=${maladie.id}; ${garde}`;
    const n = (v: string) => (v.trim() === "" ? null : Number(v.replace(",", ".")));
    const donnees = {
      maladies: rep.maladie,
      regimes: rep.regime,
      phase: rep.phase?.[0] ?? null,
      accord: profil.accord,
      prenom: profil.prenom.trim().slice(0, 40) || null,
      naissance: /^\d{4}-\d{2}-\d{2}$/.test(profil.naissance) ? profil.naissance : null,
      ...(profil.accord ? { sexe: profil.sexe || null, taille: n(profil.taille), poids: n(profil.poids), nap: n(profil.nap) } : {}),
    };
    document.cookie = `alliee_parcours=${encodeURIComponent(JSON.stringify(donnees))}; ${garde}`;
  }, [profilFait, maladie, rep, profil]);
  const phase = phasesHashimoto.find((p) => p.id === rep.phase?.[0]);
  const regs = regimes.filter((r) => rep.regime?.includes(r.id));
  const genes = gGenes.filter((g) => rep.gene?.includes(g.id));
  const besoinsChoisis = besoins.filter((b) => rep.besoin?.includes(b.id));

  if (etape >= questions.length && !profilFait) {
    const champ = "mt-2 block w-full rounded-2xl border border-sauge/40 bg-white px-5 py-4 text-lg";
    const maj = (cle: keyof typeof profil, v: string | boolean) => setProfil({ ...profil, [cle]: v });
    const complet = profil.prenom.trim() && profil.naissance && profil.sexe && profil.taille && profil.poids && profil.nap && profil.accord;
    return (
      <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
        <p className="text-sm">
          Question {total} sur {total}
        </p>
        <div className="mt-2 h-2 rounded-full bg-sauge/20">
          <div className="h-2 rounded-full bg-sauge" style={{ width: "100%" }} />
        </div>
        <h1 className="mt-8 font-titre text-3xl font-bold leading-tight">Parle-moi un peu de toi</h1>
        <p className="mt-3 leading-relaxed text-brun/80">
          Pour estimer ce dont ton corps a besoin chaque jour et adapter les portions des recettes à toi.
        </p>

        <label className="mt-6 block text-lg font-semibold">
          Ton prénom
          <input autoComplete="given-name" value={profil.prenom} onChange={(e) => maj("prenom", e.target.value)} maxLength={40} className={champ} />
        </label>
        <label className="mt-5 block text-lg font-semibold">
          Ta date de naissance
          <input type="date" autoComplete="bday" value={profil.naissance} onChange={(e) => maj("naissance", e.target.value)} className={champ} />
        </label>
        <fieldset className="mt-5">
          <legend className="text-lg font-semibold">Sexe</legend>
          <div className="mt-2 flex gap-3">
            {[
              ["femme", "Femme"],
              ["homme", "Homme"],
            ].map(([v, l]) => (
              <label key={v} className="flex flex-1 cursor-pointer items-center gap-3 rounded-2xl border border-sauge/40 bg-white px-5 py-4 text-lg">
                <input type="radio" name="sexe" checked={profil.sexe === v} onChange={() => maj("sexe", v)} className="h-5 w-5 accent-sauge" />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="mt-5 block text-lg font-semibold">
          Taille (en cm)
          <input inputMode="numeric" placeholder="165" value={profil.taille} onChange={(e) => maj("taille", e.target.value)} className={champ} />
        </label>
        <label className="mt-5 block text-lg font-semibold">
          Poids (en kg)
          <input inputMode="decimal" placeholder="62" value={profil.poids} onChange={(e) => maj("poids", e.target.value)} className={champ} />
        </label>
        <fieldset className="mt-5">
          <legend className="text-lg font-semibold">Ton activité au quotidien, sans compter le sport</legend>
          <div className="mt-2 space-y-3">
            {NIVEAUX.map((n) => (
              <label key={n.valeur} className="flex cursor-pointer items-start gap-4 rounded-2xl border border-sauge/40 bg-white px-5 py-4">
                <input type="radio" name="nap" checked={profil.nap === String(n.valeur)} onChange={() => maj("nap", String(n.valeur))} className="mt-1 h-5 w-5 accent-sauge" />
                <span>
                  <span className="block text-lg">{n.label}</span>
                  <span className="block text-sm text-brun/70">{n.aide}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="mt-6 flex cursor-pointer items-start gap-4 rounded-2xl bg-sauge/10 px-5 py-4">
          <input type="checkbox" checked={profil.accord} onChange={(e) => maj("accord", e.target.checked)} className="mt-1 h-5 w-5 accent-sauge" />
          <span className="leading-relaxed">
            J’accepte qu’Alliée enregistre ma situation, mes régimes et ces informations pour personnaliser mon plan. Je
            peux les modifier ou demander leur suppression à tout moment.
          </span>
        </label>

        <button
          onClick={() => setProfilFait(true)}
          disabled={!complet}
          className="mt-6 block w-full rounded-full bg-sauge px-6 py-4 text-center text-lg font-semibold text-white disabled:opacity-40"
        >
          Voir mon plan
        </button>
        <button onClick={() => setProfilFait(true)} className="mt-3 block w-full py-2 text-center text-sauge underline">
          Passer cette étape
        </button>
        <button onClick={() => aller(questions.length - 1)} className="mt-2 py-2 text-sauge underline">
          Retour
        </button>
      </main>
    );
  }

  if (profilFait && maladie && regs.length && genes.length && besoinsChoisis.length) {
    const idsRegimes = regs.map((r) => r.id);
    const compatibles = recettesPour(idsRegimes, rep.maladie ?? []);
    const offerte = compatibles[0];
    const autres = compatibles.length - 1;
    const sansRegime = idsRegimes.includes("aucun");
    const params = new URLSearchParams({ maladie: maladie.id, regime: idsRegimes.join(",") });
    if (phase) params.set("phase", phase.id);

    return (
      <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
        <h1 className="font-titre text-3xl font-bold leading-tight">Voilà ton plan, prêt.</h1>
        <p className="mt-4 text-lg leading-relaxed">
          Voilà ce que je retiens : {liste(maladiesChoisies.map((m) => m.phrase))}
          {phase?.phrase ? ` (${phase.phrase})` : ""}, {sansRegime ? "sans régime particulier" : `avec une alimentation ${liste(regs.map((r) => r.phrase))}`}.
          Ce qui te pèse le plus : {liste(genes.map((g) => g.phrase))}. Tu aimerais {liste(besoinsChoisis.map((b) => b.phrase))}.
        </p>

        <section className="mt-8 border-y border-sauge/30 py-6">
          <h2 className="font-titre text-xl font-semibold text-sauge">Le savais-tu ?</h2>
          <div className="mt-2 space-y-4">
            {genes.map((g) => (
              <div key={g.id}>
                {genes.length > 1 && <h3 className="font-semibold">{g.label}</h3>}
                <p className="mt-1 text-lg leading-relaxed">{carteGene(g, [...(rep.maladie ?? []), ...(rep.regime ?? [])])}</p>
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
                <Cadenas />
              </li>
            )}
            <li className="flex justify-between gap-4 py-3">
              <span>« Puis-je manger ça ? » avec scan de code-barres</span>
              <Cadenas />
            </li>
            <li className="flex justify-between gap-4 py-3">
              <span>Ton journal de bord, sans limite</span>
              <Cadenas />
            </li>
            <li className="flex justify-between gap-4 py-3">
              <span>Toutes les cartes « Le savais-tu ? »</span>
              <Cadenas />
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
            setProfilFait(false);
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

  if (!presente && etape === 0 && !rep.maladie) return <Presentation onCommencer={() => { setPresente(true); window.scrollTo(0, 0); }} />;

  const q = questions[Math.min(etape, questions.length - 1)];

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

function Cadenas() {
  return (
    <svg aria-label="Verrouillé" role="img" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-brun/50" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
