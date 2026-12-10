import { clientAdmin } from "@/lib/supabase";
import { ALLAITEMENT_KCAL, CANCER_MIN_KCAL_KG, GROSSESSE_KCAL, facteurPortion, metabolismeBase, profilComplet, repartition, type Profil } from "@/lib/besoins";

export type DonneesProfil = Profil & { pathologies?: string[]; regimes?: string[] | null; sport_type?: string | null; sport_seances?: number | null; sport_minutes?: number | null; prend_collation?: boolean | null; equipements_absents?: string[] | null; grossesse?: number | null; allaitement?: boolean | null };

// Profil, activités du jour et besoins calculés. Sans compte (aperçu), tout est vide.
export async function chargerBesoins(email: string | null, pathologies: string[]) {
  const vide = { profil: { pathologies } as DonneesProfil, activites: [] as { id: number; type: string; minutes: number; kcal: number }[], quotidien: null as number | null, sport: 0, minutesSport: 0, total: null as number | null, facteur: 1, repartition: repartition(true) };
  if (!email) return vide;

  const { data } = await clientAdmin()
    .from("abonnes")
    .select("pathologies, sexe, annee_naissance, taille_cm, poids_kg, nap, regimes, sport_type, sport_seances, sport_minutes, prend_collation, equipements_absents, grossesse, allaitement")
    .eq("email", email)
    .maybeSingle();
  const profil = (data ?? { pathologies }) as DonneesProfil;

  const jour = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());
  const { data: act } = await clientAdmin().from("activites").select("id, type, minutes, kcal").eq("email", email).eq("jour", jour).order("id");
  const activites = (act ?? []) as typeof vide.activites;
  const enPlus = activites.reduce((s, a) => s + (Number(a.kcal) || 0), 0);
  const sport = enPlus;
  const minutesSport = activites.reduce((m, x) => m + (Number(x.minutes) || 0), 0);

  const base = profilComplet(profil) ? metabolismeBase(profil) : null;
  let quotidien = base ? Math.round(base * Number(profil.nap)) : null;
  if (quotidien) {
    // Grossesse et allaitement (EFSA) ; cancer : jamais moins de 25 kcal par kilo (ESPEN).
    if (profil.sexe === "femme" && profil.grossesse) quotidien += GROSSESSE_KCAL[profil.grossesse] ?? 0;
    if (profil.sexe === "femme" && profil.allaitement) quotidien += ALLAITEMENT_KCAL;
    if ((profil.pathologies ?? pathologies).includes("cancer") && profil.poids_kg) quotidien = Math.max(quotidien, Math.round(CANCER_MIN_KCAL_KG * Number(profil.poids_kg)));
  }
  const total = quotidien ? quotidien + sport : null;
  return { profil, activites, quotidien, sport, minutesSport, total, facteur: total ? facteurPortion(total) : 1, repartition: repartition(profil.prend_collation !== false) };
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
  const { data } = await clientAdmin()
    .from("abonnes")
    .select("pathologies, regimes, phase_thyroide, sexe, prenom, date_naissance")
    .eq("email", email)
    .maybeSingle();
  if (!data) return;

  // Prénom et date de naissance : repris même sans accord santé (ce ne sont pas des données de santé).
  const ident: Record<string, unknown> = {};
  if (typeof p.prenom === "string" && p.prenom.trim() && !data.prenom) ident.prenom = p.prenom.trim().slice(0, 40);
  const date = typeof p.naissance === "string" ? dateNaissance(p.naissance) : null;
  if (date && !data.date_naissance) Object.assign(ident, { date_naissance: date, annee_naissance: Number(date.slice(0, 4)) });
  if (Object.keys(ident).length) await clientAdmin().from("abonnes").update(ident).eq("email", email);
  if (p.accord !== true) return;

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
  const naissance = date ? Number(date.slice(0, 4)) : nb(p.annee, annee - 100, annee - 18);
  const taille = nb(p.taille, 120, 220);
  const poids = nb(p.poids, 30, 250);
  const nap = [1.4, 1.6, 1.8, 2.0].includes(p.nap as number) ? (p.nap as number) : null;
  if (!data.sexe && sexe && naissance && taille && poids && nap) {
    Object.assign(maj, { sexe, annee_naissance: naissance, taille_cm: taille, poids_kg: poids, nap, consentement_profil_le: new Date().toISOString() });
  }
  if (Object.keys(maj).length) await clientAdmin().from("abonnes").update(maj).eq("email", email);
}

// Date de naissance au format AAAA-MM-JJ, entre 18 et 100 ans, sinon null.
export function dateNaissance(v: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(v + "T12:00:00Z");
  if (isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) return null;
  const age = (Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000);
  return age >= 18 && age <= 100 ? v : null;
}
