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

  // Premier jour des règles : on coche aussi les jours suivants, selon la durée habituelle enregistrée.
  let ajoutes = 0;
  if (regles) {
    const veille = new Date(Date.parse(`${jour}T00:00:00Z`) - 86400000).toISOString().slice(0, 10);
    const [{ data: avant }, { data: profil }] = await Promise.all([
      base.from("cycle").select("regles").eq("email", email).eq("jour", veille).maybeSingle(),
      base.from("abonnes").select("duree_regles").eq("email", email).maybeSingle(),
    ]);
    const duree = Number(profil?.duree_regles) || 0;
    if (!avant?.regles && duree > 1) {
      const lignes = Array.from({ length: duree - 1 }, (_, k) => ({
        email,
        jour: new Date(Date.parse(`${jour}T00:00:00Z`) + (k + 1) * 86400000).toISOString().slice(0, 10),
        regles: true,
      }));
      const { error: e2 } = await base.from("cycle").upsert(lignes, { onConflict: "email,jour" });
      if (!e2) ajoutes = lignes.length;
    }
  }
  revalidatePath("/journal");
  return ajoutes ? `Ton cycle est enregistré. J’ai aussi coché les ${ajoutes} jours suivants : décoche-les si tes règles s’arrêtent plus tôt.` : "Ton cycle est enregistré.";
}

export async function enregistrerDurees(donnees: FormData) {
  const { email } = await abonneConnecte();
  const regles = Math.round(Number(donnees.get("duree_regles")));
  const cycle = Math.round(Number(donnees.get("duree_cycle")));
  await clientAdmin()
    .from("abonnes")
    .update({
      duree_regles: regles >= 2 && regles <= 10 ? regles : null,
      duree_cycle: cycle >= 21 && cycle <= 45 ? cycle : null,
    })
    .eq("email", email);
  revalidatePath("/journal");
}
