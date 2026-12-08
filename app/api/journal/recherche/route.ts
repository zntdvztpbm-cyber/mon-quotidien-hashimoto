import { NextResponse } from "next/server";
import { clientAdmin } from "@/lib/supabase";
import { lecteur } from "@/lib/acces";
import { SYMPTOMES, FLUX } from "@/app/journal/cycle-donnees";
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
      const symptomes = ((l.symptomes as string[] | null) ?? []).map((id) => SYMPTOMES.find((s) => s.id === id)?.label).filter(Boolean) as string[];
      const flux = FLUX.find((f) => f.valeur === l.flux)?.label;
      const regles = l.regles ? `Règles${flux ? `, flux ${flux.toLowerCase()}` : ""}` : "";
      if (!regles && symptomes.length === 0) continue;
      if (reste.length === 0) {
        // « règles » seul : les jours de règles, avec le flux.
        if (l.regles) resultats.push({ jour: l.jour, rubrique: "Mon cycle", texte: regles });
        continue;
      }
      // Sinon on ne montre que ce qui correspond à la recherche (ex. « règles ballonnement » : Ballonnements, sans le flux).
      const parties = [regles, ...symptomes].filter(Boolean);
      if (!correspond(parties.join(" "), reste)) continue;
      const utiles = parties.filter((t) => reste.some((r) => correspond(t, [r])));
      resultats.push({ jour: l.jour, rubrique: "Mon cycle", texte: utiles.join(" · ") });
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
  }
  return NextResponse.json({ resultats: resultats.slice(0, 100) });
}
