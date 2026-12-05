"use server";

import { clientAdmin } from "@/lib/supabase";
import { abonneConnecte } from "@/lib/acces";

export async function enregistrerHydratation(ml: number): Promise<boolean> {
  const { email } = await abonneConnecte();
  const valeur = Math.round(Number(ml));
  if (!Number.isFinite(valeur) || valeur < 0 || valeur > 8000) return false;
  const jour = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());
  const { error } = await clientAdmin()
    .from("hydratation")
    .upsert({ email, jour, ml: valeur, modifie_le: new Date().toISOString() }, { onConflict: "email,jour" });
  if (error) console.error("hydratation", error.message);
  return !error;
}
