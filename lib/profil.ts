import { clientAdmin } from "@/lib/supabase";
import { ACTIVITES, depenseActivite, facteurPortion, metabolismeBase, profilComplet, type Profil } from "@/lib/besoins";

export type DonneesProfil = Profil & { pathologies?: string[]; regimes?: string[] | null; sport_type?: string | null; sport_seances?: number | null; sport_minutes?: number | null };

// Profil, activités du jour et besoins calculés. Sans compte (aperçu), tout est vide.
export async function chargerBesoins(email: string | null, pathologies: string[]) {
  const vide = { profil: { pathologies } as DonneesProfil, activites: [] as { id: number; type: string; minutes: number; kcal: number }[], quotidien: null as number | null, sport: 0, sportHabituel: 0, total: null as number | null, facteur: 1 };
  if (!email) return vide;

  const { data } = await clientAdmin()
    .from("abonnes")
    .select("pathologies, sexe, annee_naissance, taille_cm, poids_kg, nap, regimes, sport_type, sport_seances, sport_minutes")
    .eq("email", email)
    .maybeSingle();
  const profil = (data ?? { pathologies }) as DonneesProfil;

  const jour = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());
  const { data: act } = await clientAdmin().from("activites").select("id, type, minutes, kcal").eq("email", email).eq("jour", jour).order("id");
  const activites = (act ?? []) as typeof vide.activites;
  const enPlus = activites.reduce((s, a) => s + (Number(a.kcal) || 0), 0);
  // Sport habituel du profil, réparti en moyenne sur les 7 jours de la semaine.
  const habit = ACTIVITES.find((a) => a.id === profil.sport_type);
  const sportHabituel =
    habit && profil.sport_seances && profil.sport_minutes && profil.poids_kg
      ? Math.round((depenseActivite(habit.met, profil.sport_minutes, Number(profil.poids_kg)) * profil.sport_seances) / 7)
      : 0;
  const sport = enPlus + sportHabituel;

  const base = profilComplet(profil) ? metabolismeBase(profil) : null;
  const quotidien = base ? Math.round(base * Number(profil.nap)) : null;
  const total = quotidien ? quotidien + sport : null;
  return { profil, activites, quotidien, sport, sportHabituel, total, facteur: total ? facteurPortion(total) : 1 };
}

// Après le paiement : reprend ce que la personne a rempli dans le parcours « Commencer »
// (gardé dans un cookie sur son téléphone) et le copie dans son compte, si le compte est encore vide.
export async function appliquerParcours(email: string) {
  const { cookies } = await import("next/headers");
  const brut = (await cookies()).get("alliee_parcours")?.value;
  if (!brut) return;
  let p: Record<string, unknown>;
  try {
    p = JSON.parse(decodeURIComponent(brut));
  } catch {
    return;
  }
  if (p.accord !== true) return;

  const { data } = await clientAdmin()
    .from("abonnes")
    .select("pathologies, regimes, phase_thyroide, sexe")
    .eq("email", email)
    .maybeSingle();
  if (!data) return;

  const mots = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && /^[a-z0-9-]+$/.test(x)).slice(0, 12) : []);
  const nb = (v: unknown, min: number, max: number) => (typeof v === "number" && v >= min && v <= max ? v : null);
  const annee = new Date().getFullYear();
  const maj: Record<string, unknown> = {};

  const maladies = mots(p.maladies);
  if (maladies.length && !(data.pathologies as string[] | null)?.length) maj.pathologies = maladies;
  const regimes = mots(p.regimes);
  if (regimes.length && !(data.regimes as string[] | null)?.length) maj.regimes = regimes;
  if (typeof p.phase === "string" && /^[a-z]+$/.test(p.phase) && !data.phase_thyroide) maj.phase_thyroide = p.phase;

  const sexe = p.sexe === "femme" || p.sexe === "homme" ? p.sexe : null;
  const naissance = nb(p.annee, annee - 100, annee - 18);
  const taille = nb(p.taille, 120, 220);
  const poids = nb(p.poids, 30, 250);
  const nap = [1.4, 1.6, 1.8, 2.0].includes(p.nap as number) ? (p.nap as number) : null;
  if (!data.sexe && sexe && naissance && taille && poids && nap) {
    Object.assign(maj, { sexe, annee_naissance: naissance, taille_cm: taille, poids_kg: poids, nap, consentement_profil_le: new Date().toISOString() });
  }
  if (Object.keys(maj).length) await clientAdmin().from("abonnes").update(maj).eq("email", email);
}
