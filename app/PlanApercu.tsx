// Plan personnalisé, recette offerte et liste de ce que débloque l'abonnement.
// Montré aux personnes en accès gratuit (page « Mon plan ») à partir de ce qu'elles ont rempli à l'inscription.
import { adapter } from "@/lib/besoins";
import { maladiesChoix, regimes, gGenes, carteGene, besoins, phasesHashimoto, recettesPour } from "./app/donnees";

function liste(mots: string[]) {
  if (mots.length <= 1) return mots.join("");
  return mots.slice(0, -1).join(", ") + " et " + mots[mots.length - 1];
}

function Cadenas() {
  return (
    <svg aria-label="Verrouillé" role="img" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-brun/50" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export default function PlanApercu(p: { maladies: string[]; phase: string | null; regimes: string[]; genes: string[]; besoins: string[]; prenom?: string; facteur?: number; total?: number | null }) {
  const maladiesChoisies = maladiesChoix.filter((m) => p.maladies.includes(m.id));
  const phase = phasesHashimoto.find((x) => x.id === p.phase);
  const regs = regimes.filter((r) => p.regimes.includes(r.id));
  const genes = gGenes.filter((g) => p.genes.includes(g.id));
  const besoinsChoisis = besoins.filter((b) => p.besoins.includes(b.id));
  const idsRegimes = regs.map((r) => r.id);
  const compatibles = recettesPour(idsRegimes.length ? idsRegimes : ["aucun"], p.maladies);
  const offerte = compatibles[0];
  const autres = compatibles.length - 1;
  const sansRegime = !idsRegimes.length || idsRegimes.includes("aucun");
  const params = new URLSearchParams({ maladie: maladiesChoisies[0]?.id ?? "", regime: idsRegimes.join(",") });

  return (
    <>
      <h1 className="font-titre text-3xl font-bold leading-tight">{p.prenom ? `${p.prenom}, voilà ton plan.` : "Voilà ton plan."}</h1>
      <p className="mt-4 text-lg leading-relaxed">
        Voilà ce que je retiens : {maladiesChoisies.length ? liste(maladiesChoisies.map((m) => m.phrase)) : "ta situation"}
        {phase?.phrase ? ` (${phase.phrase})` : ""}, {sansRegime ? "sans régime particulier" : `avec une alimentation ${liste(regs.map((r) => r.phrase))}`}.
        {genes.length ? ` Ce qui te pèse le plus : ${liste(genes.map((g) => g.phrase))}.` : ""}
        {besoinsChoisis.length ? ` Tu aimerais ${liste(besoinsChoisis.map((b) => b.phrase))}.` : ""}
      </p>

      {genes.length > 0 && (
        <section className="mt-8 border-y border-sauge/30 py-6">
          <h2 className="font-titre text-xl font-semibold text-sauge">Le savais-tu ?</h2>
          <div className="mt-2 space-y-4">
            {genes.map((g) => (
              <div key={g.id}>
                {genes.length > 1 && <h3 className="font-semibold">{g.label}</h3>}
                <p className="mt-1 text-lg leading-relaxed">{carteGene(g, [...p.maladies, ...p.regimes])}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {offerte ? (
        <section className="mt-8">
          <h2 className="font-titre text-xl font-semibold text-sauge">Ta première recette, offerte</h2>
          <h3 className="mt-2 text-lg font-semibold">{offerte.titre}</h3>
          <ul className="mt-2 list-inside list-disc leading-relaxed">
            {offerte.ingredients.map((i) => (
              <li key={i}>{adapter(i, p.facteur ?? 1)}</li>
            ))}
          </ul>
          {p.total ? (
            <p className="mt-2 text-sm text-brun/70">Quantités adaptées à tes besoins du jour, environ {Math.round(p.total / 10) * 10} kcal.</p>
          ) : null}
          <p className="mt-3 leading-relaxed">
            <span className="font-semibold">Pourquoi cette association : </span>
            {offerte.astuce}
          </p>
        </section>
      ) : (
        <p className="mt-8 rounded-2xl bg-sauge/10 px-5 py-4 leading-relaxed">
          De nouvelles recettes compatibles avec tous tes régimes arrivent : en attendant, « Puis-je manger ça ? » et le menu
          « mon frigo » t&rsquo;aident à composer tes repas.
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
          <li className="flex justify-between gap-4 py-3">
            <span>La Map des lieux adaptés à ton régime, avec les avis des membres</span>
            <Cadenas />
          </li>
        </ul>
      </section>

      <a href={`/offre?${params.toString()}`} className="mt-8 block rounded-full bg-terracotta px-6 py-4 text-center text-lg font-semibold text-white">
        Voir l&rsquo;accès complet
      </a>
      <p className="mt-10 text-sm leading-relaxed text-brun/70">Ce contenu ne remplace pas le suivi de ton médecin.</p>
    </>
  );
}
