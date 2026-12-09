import { NextResponse } from "next/server";
import { clientAdmin } from "@/lib/supabase";
import { lecteur } from "@/lib/acces";
import { SYMPTOMES, FLUX } from "@/app/journal/cycle-donnees";
import { FORMES } from "@/app/journal/transit-donnees";
import { correspond, estMotCycle, racines, type Resultat } from "@/app/journal/recherche-outils";

export const dynamic = "force-dynamic";

const CHAMPS: [string, string][] = [
  ["repas_matin", "Petit-déjeuner"],
  ["ressenti_matin", "Après le petit-déjeuner"],
  ["repas_midi", "Déjeuner"],
  ["ressenti_midi", "Après le déjeuner"],
  ["repas_collation", "Collation"],
  ["ressenti_apres_midi", "L’après-midi"],
  ["repas_soir", "Dîner"],
  ["ressenti_soir", "Après le dîner"],
  ["stress_autre", "Stress"],
  ["note_du_soir", "Note du soir"],
  ["gratitudes", "Gratitudes"],
];

// Autres mots que l'utilisatrice peut employer pour parler du flux et des symptômes de « Mon cycle ».
const SYNONYMES_FLUX: Record<number, string> = {
  1: "faible peu petit",
  2: "normal modéré",
  3: "hémorragique fort important beaucoup",
};
const SYNONYMES: Record<string, string> = {
  crampes: "douleur mal ventre spasmes contractions",
  ballonnements: "ballonnée ventre gonflé gaz",
  fatigue: "fatiguée épuisée épuisement crevée lassitude",
  tete: "migraine céphalée mal tête",
  humeur: "irritable irritée énervée nerveuse triste déprime colère anxieuse",
  sucre: "fringales grignotage sucré chocolat",
  seins: "poitrine gonflés douloureux",
  acne: "bouton peau",
  transit: "constipation constipée diarrhée selles",
  sommeil: "insomnie dormir réveils nuit",
};

// Recherche dans le journal de l'abonnée. Avec « règles », « menstruation » ou « flux », on cherche dans « Mon cycle ».
export async function GET(req: Request) {
  const { email } = await lecteur();
  const q = (new URL(req.url).searchParams.get("q") ?? "").slice(0, 80);
  const rac = racines(q);
  if (!email || rac.length === 0) return NextResponse.json({ resultats: [] });
  const base = clientAdmin();
  const resultats: Resultat[] = [];

  if (rac.some(estMotCycle)) {
    const reste = rac.filter((r) => !estMotCycle(r));
    const { data } = await base.from("cycle").select("jour, regles, flux, symptomes").eq("email", email).order("jour", { ascending: false }).limit(1000);
    for (const l of data ?? []) {
      const ids = (l.symptomes as string[] | null) ?? [];
      const flux = FLUX.find((f) => f.valeur === l.flux)?.label;
      const regles = l.regles ? `Règles${flux ? `, flux ${flux.toLowerCase()}` : ""}` : "";
      // Chaque partie : ce qu'on affiche, et les mots qui permettent de la trouver.
      const parties = [
        ...(regles ? [{ affiche: regles, cherche: `${regles} ${SYNONYMES_FLUX[l.flux as number] ?? ""}` }] : []),
        ...ids
          .map((id) => ({ label: SYMPTOMES.find((s) => s.id === id)?.label, id }))
          .filter((x) => x.label)
          .map((x) => ({ affiche: x.label as string, cherche: `${x.label} ${SYNONYMES[x.id] ?? ""}` })),
      ];
      if (parties.length === 0) continue;
      if (reste.length === 0) {
        // « règles » seul : les jours de règles, avec le flux.
        if (l.regles) resultats.push({ jour: l.jour, rubrique: "Mon cycle", texte: regles });
        continue;
      }
      // Sinon on ne montre que ce qui correspond à la recherche (ex. « règles ballonnement » : Ballonnements, sans le flux).
      if (!correspond(parties.map((x) => x.cherche).join(" "), reste)) continue;
      const utiles = parties.filter((x) => reste.some((r) => correspond(x.cherche, [r])));
      resultats.push({ jour: l.jour, rubrique: "Mon cycle", texte: utiles.map((x) => x.affiche).join(" · ") });
    }
  } else {
    const { data } = await base.from("journal").select(`jour, stress_techniques, ${CHAMPS.map(([c]) => c).join(", ")}`).eq("email", email).order("jour", { ascending: false }).limit(2000);
    for (const l of (data ?? []) as unknown as Record<string, unknown>[]) {
      for (const [c, rubrique] of CHAMPS) {
        const t = typeof l[c] === "string" ? (l[c] as string).trim() : "";
        if (t && correspond(t, rac)) resultats.push({ jour: l.jour as string, rubrique, texte: t });
      }
      const tech = Array.isArray(l.stress_techniques) ? (l.stress_techniques as string[]).join(", ") : "";
      if (tech && correspond(tech, rac)) resultats.push({ jour: l.jour as string, rubrique: "Anti-stress", texte: tech });
    }
    // Passages aux toilettes (page « Mon transit »).
    const { data: tr } = await base.from("transit").select("jour, heure, forme, details, note").eq("email", email).order("jour", { ascending: false }).limit(3000);
    for (const l of tr ?? []) {
      const forme = l.forme ? `Type ${l.forme}` : "";
      const details = ((l.details as string[] | null) ?? []).join(", ");
      const note = ((l.note as string | null) ?? "").trim();
      const cherche = [forme, l.forme ? FORMES[(l.forme as number) - 1] : "", details, note, "transit toilettes selles"].join(" ");
      if (correspond(cherche, rac))
        resultats.push({ jour: l.jour as string, rubrique: `Transit ${String(l.heure).slice(0, 5)}`, texte: [forme, details, note].filter(Boolean).join(" · ") || "Passage" });
    }
  }
  return NextResponse.json({ resultats: resultats.slice(0, 100) });
}
