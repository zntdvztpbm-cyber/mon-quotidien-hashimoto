"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clientAdmin } from "@/lib/supabase";
import { abonneConnecte } from "@/lib/acces";
import { TECHNIQUES_STRESS } from "./stress";

function texte(donnees: FormData, nom: string, max: number): string | null {
  const valeur = String(donnees.get(nom) ?? "").trim().slice(0, max);
  return valeur === "" ? null : valeur;
}

function echelle(donnees: FormData, nom: string): number | null {
  const n = Number(donnees.get(nom));
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
}

function sur10(donnees: FormData, nom: string): number | null {
  const n = Number(donnees.get(nom));
  return Number.isInteger(n) && n >= 1 && n <= 10 ? n : null;
}

function heures(donnees: FormData, nom: string): number | null {
  const brut = String(donnees.get(nom) ?? "").replace(",", ".").trim();
  if (brut === "") return null;
  const n = Number(brut);
  return Number.isFinite(n) && n >= 0 && n <= 24 ? n : null;
}

function jourValide(j: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(j)) return false;
  const d = new Date(`${j}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === j;
}

export async function accepterJournal() {
  const { email } = await abonneConnecte();
  await clientAdmin()
    .from("abonnes")
    .update({ consentement_journal_le: new Date().toISOString() })
    .eq("email", email);
  redirect("/journal");
}

export async function enregistrerJournee(_avant: string, donnees: FormData): Promise<string> {
  const { email, consentement } = await abonneConnecte();
  if (!consentement) redirect("/journal");

  const aujourdhui = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());
  const demande = String(donnees.get("jour") ?? "");
  const jour = jourValide(demande) && demande <= aujourdhui ? demande : aujourdhui;

  const { error } = await clientAdmin()
    .from("journal")
    .upsert(
      {
        email,
        jour,
        sommeil_heures: heures(donnees, "sommeil_heures"),
        coucher: texte(donnees, "coucher", 20),
        energie_matin: echelle(donnees, "energie_matin"),
        energie_apres_midi: echelle(donnees, "energie_apres_midi"),
        ressenti_apres_midi: texte(donnees, "ressenti_apres_midi", 1000),
        repas_collation: texte(donnees, "repas_collation", 1000),
        heure_collation: texte(donnees, "heure_collation", 5),
        repas_matin: texte(donnees, "repas_matin", 1000),
        heure_matin: texte(donnees, "heure_matin", 5),
        ressenti_matin: texte(donnees, "ressenti_matin", 1000),
        repas_midi: texte(donnees, "repas_midi", 1000),
        heure_midi: texte(donnees, "heure_midi", 5),
        ressenti_midi: texte(donnees, "ressenti_midi", 1000),
        repas_soir: texte(donnees, "repas_soir", 1000),
        heure_soir: texte(donnees, "heure_soir", 5),
        ressenti_soir: texte(donnees, "ressenti_soir", 1000),
        note_du_soir: texte(donnees, "note_du_soir", 3000),
        gratitudes: texte(donnees, "gratitudes", 2000),
        qualite_sommeil: sur10(donnees, "qualite_sommeil"),
        reveil: ["reposee", "fatiguee", "epuisee"].includes(String(donnees.get("reveil"))) ? String(donnees.get("reveil")) : null,
        stress_niveau: sur10(donnees, "stress_niveau"),
        stress_techniques: donnees.getAll("stress_techniques").map(String).filter((t) => TECHNIQUES_STRESS.includes(t)),
        stress_autre: texte(donnees, "stress_autre", 200),
        moment_calme: donnees.get("moment_calme") === "oui" ? true : donnees.get("moment_calme") === "non" ? false : null,
        modifie_le: new Date().toISOString(),
      },
      { onConflict: "email,jour" }
    );

  if (error) {
    console.error("journal", error.message);
    return "L’enregistrement n’a pas fonctionné. Réessaie dans un instant.";
  }
  revalidatePath("/journal");
  return "Ta journée est enregistrée.";
}
