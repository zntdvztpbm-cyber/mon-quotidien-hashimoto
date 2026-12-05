"use server";

import { redirect } from "next/navigation";
import { clientAdmin } from "@/lib/supabase";
import { abonneConnecte } from "@/lib/acces";
import { ACTIVITES, NIVEAUX } from "@/lib/besoins";
import { regimes, phasesHashimoto, maladiesChoix } from "../app/donnees";

function nombre(donnees: FormData, nom: string, min: number, max: number): number | null {
  const n = Number(String(donnees.get(nom) ?? "").replace(",", ".").trim());
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

export async function enregistrerProfil(donnees: FormData) {
  const { email } = await abonneConnecte();
  if (donnees.get("accord") !== "oui") redirect("/profil?erreur=accord");

  const annee = new Date().getFullYear();
  const sexe = ["femme", "homme"].includes(String(donnees.get("sexe"))) ? String(donnees.get("sexe")) : null;
  const naissance = nombre(donnees, "annee_naissance", annee - 100, annee - 18);
  const taille = nombre(donnees, "taille_cm", 120, 220);
  const poids = nombre(donnees, "poids_kg", 30, 250);
  const nap = nombre(donnees, "nap", 1, 2.5);
  if (!sexe || !naissance || !taille || !poids || !nap || !NIVEAUX.some((x) => x.valeur === nap)) redirect("/profil?erreur=champs");

  const maladies = donnees.getAll("maladie").map(String).filter((m) => maladiesChoix.some((x) => x.id === m));
  if (maladies.length === 0) redirect("/profil?erreur=champs");
  const sportType = ACTIVITES.some((a) => a.id === String(donnees.get("sport_type"))) ? String(donnees.get("sport_type")) : null;
  const seances = sportType ? nombre(donnees, "sport_seances", 1, 14) : null;
  const minutes = sportType ? nombre(donnees, "sport_minutes", 5, 300) : null;

  const choisis = donnees.getAll("regime").map(String).filter((r) => regimes.some((x) => x.id === r));
  const phase = String(donnees.get("phase") ?? "");

  const { error } = await clientAdmin()
    .from("abonnes")
    .update({
      sexe,
      annee_naissance: Math.round(naissance),
      taille_cm: Math.round(taille),
      poids_kg: Math.round(poids * 10) / 10,
      nap,
      regimes: choisis.includes("aucun") ? ["aucun"] : choisis,
      pathologies: maladies,
      sport_type: sportType && seances && minutes ? sportType : null,
      sport_seances: sportType && seances && minutes ? Math.round(seances) : null,
      sport_minutes: sportType && seances && minutes ? Math.round(minutes) : null,
      phase_thyroide: maladies.includes("hashimoto") && phasesHashimoto.some((p) => p.id === phase) ? phase : null,
      consentement_profil_le: new Date().toISOString(),
    })
    .eq("email", email);

  if (error) {
    console.error("profil", error.message);
    redirect("/profil?erreur=enregistrement");
  }
  redirect("/espace?profil=ok");
}
