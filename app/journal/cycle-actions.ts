"use server";

import { revalidatePath } from "next/cache";
import { clientAdmin } from "@/lib/supabase";
import { abonneConnecte } from "@/lib/acces";
import { SYMPTOMES } from "./cycle-donnees";

export async function enregistrerCycle(_avant: string, donnees: FormData): Promise<string> {
  const { email, consentement } = await abonneConnecte();
  if (!consentement) return "Accepte d’abord les conditions du journal.";

  const aujourdhui = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());
  const jour = String(donnees.get("jour") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(jour) || jour > aujourdhui) return "Date invalide.";

  const regles = donnees.get("regles") === "oui";
  const fluxBrut = Number(donnees.get("flux"));
  const flux = regles && [1, 2, 3].includes(fluxBrut) ? fluxBrut : null;
  const symptomes = donnees
    .getAll("symptome")
    .map(String)
    .filter((s) => SYMPTOMES.some((x) => x.id === s));

  const base = clientAdmin();
  const { error } =
    !regles && symptomes.length === 0
      ? await base.from("cycle").delete().eq("email", email).eq("jour", jour)
      : await base.from("cycle").upsert({ email, jour, regles, flux, symptomes, modifie_le: new Date().toISOString() }, { onConflict: "email,jour" });

  if (error) {
    console.error("cycle", error.message);
    return "L’enregistrement n’a pas fonctionné. Réessaie dans un instant.";
  }
  revalidatePath("/journal");
  return "Ton cycle est enregistré.";
}
