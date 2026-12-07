"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clientAdmin, clientSupabase } from "@/lib/supabase";
import { membreConnecte } from "@/lib/acces";
import { NIVEAUX } from "@/lib/besoins";
import { dateNaissance } from "@/lib/profil";
import { regimes, phasesHashimoto, maladiesChoix, gGenes, besoins } from "../app/donnees";

function nombre(donnees: FormData, nom: string, min: number, max: number): number | null {
  const n = Number(String(donnees.get(nom) ?? "").replace(",", ".").trim());
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

async function enregistrer(email: string, section: string, maj: Record<string, unknown>) {
  const { error } = await clientAdmin().from("abonnes").update(maj).eq("email", email);
  if (error) {
    console.error("profil", section, error.message);
    redirect(`/profil?section=${section}&erreur=enregistrement`);
  }
  // Les pages déjà préparées (accueil, compte, profil, plan, savoir) se mettent à jour tout de suite.
  revalidatePath("/", "layout");
  redirect("/compte?enregistre=1");
}

// Prénom et date de naissance.
export async function enregistrerInfos(donnees: FormData) {
  const { email } = await membreConnecte();
  const prenom = String(donnees.get("prenom") ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
  const date = dateNaissance(String(donnees.get("naissance") ?? ""));
  if (!prenom || !date) redirect("/profil?section=infos&erreur=infos");
  await enregistrer(email, "infos", { prenom, date_naissance: date, annee_naissance: Number(date.slice(0, 4)) });
}

// Maladies, état de la thyroïde et régimes alimentaires.
export async function enregistrerSituation(donnees: FormData) {
  const { email } = await membreConnecte();
  if (donnees.get("accord") !== "oui") redirect("/profil?section=situation&erreur=accord");
  const maladies = donnees.getAll("maladie").map(String).filter((m) => maladiesChoix.some((x) => x.id === m));
  if (maladies.length === 0) redirect("/profil?section=situation&erreur=situation");
  const choisis = donnees.getAll("regime").map(String).filter((r) => regimes.some((x) => x.id === r));
  const phase = String(donnees.get("phase") ?? "");
  const thyroide = maladies.includes("hashimoto") || maladies.includes("basedow");
  await enregistrer(email, "situation", {
    pathologies: maladies,
    regimes: choisis.includes("aucun") ? ["aucun"] : choisis,
    phase_thyroide: thyroide && phasesHashimoto.some((p) => p.id === phase) ? phase : null,
    genes: donnees.getAll("gene").map(String).filter((g) => gGenes.some((x) => x.id === g)),
    besoins: donnees.getAll("besoin").map(String).filter((b) => besoins.some((x) => x.id === b)),
    consentement_profil_le: new Date().toISOString(),
  });
}

// Sexe, taille, poids et activité au quotidien.
export async function enregistrerMesures(donnees: FormData) {
  const { email } = await membreConnecte();
  if (donnees.get("accord") !== "oui") redirect("/profil?section=mesures&erreur=accord");
  const sexe = ["femme", "homme"].includes(String(donnees.get("sexe"))) ? String(donnees.get("sexe")) : null;
  const taille = nombre(donnees, "taille_cm", 120, 220);
  const poids = nombre(donnees, "poids_kg", 30, 250);
  const nap = nombre(donnees, "nap", 1, 2.5);
  if (!sexe || !taille || !poids || !nap || !NIVEAUX.some((x) => x.valeur === nap)) redirect("/profil?section=mesures&erreur=mesures");
  (await cookies()).set("alliee_sexe", sexe, { path: "/", maxAge: 31536000, sameSite: "lax" });
  await enregistrer(email, "mesures", {
    sexe,
    taille_cm: Math.round(taille),
    poids_kg: Math.round(poids * 10) / 10,
    nap,
    sport_type: null,
    sport_seances: null,
    sport_minutes: null,
    consentement_profil_le: new Date().toISOString(),
  });
}

// Nouveau mot de passe (aussi pour les comptes créés avant les mots de passe, connectés par code).
export async function changerMotDePasse(donnees: FormData) {
  await membreConnecte();
  const mdp = String(donnees.get("motdepasse") ?? "");
  if (mdp.length < 8) redirect("/profil?section=motdepasse&erreur=mdp");
  if (mdp !== String(donnees.get("confirmation") ?? "")) redirect("/profil?section=motdepasse&erreur=confirmation");
  const supabase = await clientSupabase();
  const { error } = await supabase.auth.updateUser({ password: mdp });
  if (error) {
    console.error("mot de passe", error.message);
    redirect("/profil?section=motdepasse&erreur=enregistrement");
  }
  revalidatePath("/", "layout");
  redirect("/compte?enregistre=1");
}

// Ville d'une saisie libre (« montpellier », « 34000 ») : nom officiel et centre de la ville, jamais une adresse.
async function trouverVille(saisie: string): Promise<{ nom: string; lat: number; lon: number } | null> {
  try {
    const r = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&featuretype=settlement&accept-language=fr&q=${encodeURIComponent(saisie)}`,
      { headers: { "User-Agent": "Alliee/1.0 (application de nutrition)" }, signal: AbortSignal.timeout(8000) },
    );
    const [p] = (await r.json()) as { lat: string; lon: string; name?: string; address?: Record<string, string> }[];
    if (!p) return null;
    const a = p.address ?? {};
    const nom = a.city || a.town || a.village || a.municipality || p.name;
    if (!nom) return null;
    return { nom, lat: Math.round(Number(p.lat) * 100) / 100, lon: Math.round(Number(p.lon) * 100) / 100 };
  } catch {
    return null;
  }
}

// Visibilité sur la Map (accès complet) : ville, et ce que la personne accepte de montrer.
export async function enregistrerVisibilite(donnees: FormData) {
  const { email, statut } = await membreConnecte();
  if (statut !== "actif") redirect("/plan");
  const visible = donnees.get("visible") === "oui";
  const saisie = String(donnees.get("ville") ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
  const maj: Record<string, unknown> = {
    visible,
    montrer_maladies: donnees.get("maladies") === "oui",
    montrer_regimes: donnees.get("regimes") === "oui",
  };
  if (saisie) {
    const v = await trouverVille(saisie);
    if (!v) redirect("/profil?section=visibilite&erreur=ville");
    Object.assign(maj, { ville: v.nom, ville_lat: v.lat, ville_lon: v.lon });
  } else if (visible) redirect("/profil?section=visibilite&erreur=ville");
  await enregistrer(email, "visibilite", maj);
}
