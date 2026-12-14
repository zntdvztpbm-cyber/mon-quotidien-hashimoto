import { lecteur } from "@/lib/acces";
import Verrou, { Bandeau } from "../Verrou";
import { cartes, themes } from "./donnees";
import { clientAdmin } from "@/lib/supabase";
import { gGenes, carteGene } from "../app/donnees";
import { GENES_CARTES } from "./genes-cartes";

export const metadata = { title: "Le savais-tu ? – Alliée" };

export default async function Savoir() {
  const { abonne, pathologies, membre } = await lecteur();

  // Cartes des gênes cochées à l'inscription (« Ce qui te pèse au quotidien »), adaptées à la maladie et aux régimes.
  const { data: perso } = membre ? await clientAdmin().from("abonnes").select("genes, regimes, sexe").eq("email", membre).maybeSingle() : { data: null };
  const contexte = [...pathologies, ...((perso?.regimes as string[] | null) ?? [])];

  // Cartes qui ne concernent que les femmes (grossesse, contraception, cycle) : masquées pour un homme.
  const FEMMES = ["b-an3", "k-an3", "d-an6", "pr-an6", "lu-an7", "lu-an8", "lu-an8b", "dg-o6", "mi-o4"];
  const homme = perso?.sexe === "homme";
  const visibles = cartes.filter((c) => (c.maladies.includes("*") || c.maladies.some((m) => pathologies.includes(m))) && !(homme && FEMMES.includes(c.id)));
  // Les cartes des gênes (fatigue, brouillard mental, ballonnements…) complètent la carte existante la plus proche :
  // pour chaque gêne, la première carte de la liste visible pour cette personne reçoit le texte, adapté à sa situation.
  const idsVisibles = new Set(visibles.map((c) => c.id));
  const complements = new Map<string, { label: string; texte: string }[]>();
  const sesGenes = (perso?.genes as string[] | null) ?? [];
  for (const g of gGenes.filter((x) => sesGenes.includes(x.id))) {
    const cible = (GENES_CARTES[g.id] ?? []).find((id) => idsVisibles.has(id));
    if (!cible || (homme && g.id === "cycle")) continue;
    complements.set(cible, [...(complements.get(cible) ?? []), { label: g.label, texte: carteGene(g, contexte) }]);
  }
  const themesVisibles = themes.filter((t) => visibles.some((c) => c.theme === t.id));

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      {!abonne && <Bandeau />}
      <h1 className=" font-titre text-3xl font-bold">Le savais-tu ?</h1>
      <p className="mt-3 leading-relaxed">
        Ta maladie expliquée simplement, en petites cartes. Prends ce qui te parle, laisse le reste, et va-y doucement.
      </p>



      <Verrou actif={!abonne}>
      <div className="md:grid md:grid-cols-2 md:items-start md:gap-x-6">
      {themesVisibles.map((t) => {
        const cartesTheme = visibles.filter((c) => c.theme === t.id);
        return [
          // Une bannière par thème : on la déplie pour voir ses cartes (page plus courte).
          <details key={t.id} id={t.id} className="group mt-6 scroll-mt-6 rounded-3xl border border-sauge/30 bg-white">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-5 py-5 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block font-titre text-2xl font-semibold text-sauge">{t.titre}</span>
                <span className="mt-1 block text-sm text-brun/70">{t.intro}</span>
                <span className="mt-2 block text-sm font-semibold text-terracotta">
                  {cartesTheme.length} carte{cartesTheme.length > 1 ? "s" : ""}
                </span>
              </span>
              <span aria-hidden="true" className="mt-2 text-2xl leading-none text-sauge transition-transform group-open:rotate-180">
                ⌄
              </span>
            </summary>

            <div className="space-y-3 px-4 pb-5">
              {cartesTheme.map((c) => (
                <details key={c.id} className="rounded-2xl border border-sauge/30 bg-creme/40 px-5 py-4">
                  <summary className="cursor-pointer font-semibold">{c.titre}</summary>
                  <p className="mt-3 leading-relaxed">{c.texte}</p>
                  {(complements.get(c.id) ?? []).map((x) => (
                    <p key={x.label} className="mt-3 leading-relaxed">
                      <strong>{x.label} : </strong>
                      {x.texte}
                    </p>
                  ))}
                  {c.essaye && (
                    <p className="mt-3 rounded-xl bg-creme px-4 py-3 text-sm leading-relaxed">
                      <strong className="text-terracotta">À essayer : </strong>
                      {c.essaye}
                    </p>
                  )}
                </details>
              ))}
            </div>
          </details>,
        ];
      })}

      </div>
      </Verrou>

      <p className="mt-14 text-sm leading-relaxed text-brun/70">
        Ce contenu partage une approche basée sur l&rsquo;expérience et le bien-être. Il ne remplace en aucun cas ton suivi
        médical : continue de consulter ton médecin ou ton endocrinologue pour ton traitement et tes analyses.
      </p>
    </main>
  );
}
