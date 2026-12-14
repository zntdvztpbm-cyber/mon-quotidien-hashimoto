import { lecteur } from "@/lib/acces";
import { cartes, themes } from "./donnees";
import { clientAdmin } from "@/lib/supabase";
import { gGenes, carteGene } from "../app/donnees";
import { GENES_CARTES } from "./genes-cartes";

// Cartes visibles pour la personne connectée, compléments des gênes compris, et thèmes qui en ont.
export async function cartesLecteur() {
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

  return { abonne, visibles, complements, themesVisibles };
}
