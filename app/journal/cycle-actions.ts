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
  const { data: avantModif } = await base.from("cycle").select("regles").eq("email", email).eq("jour", jour).maybeSingle();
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
  // Premier jour décoché : les jours de règles qui suivaient (cochés d'un coup) sont annulés aussi.
  let retires = 0;
  if (!regles && avantModif?.regles) {
    const jourPlus = (n: number) => new Date(Date.parse(`${jour}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
    const { data: veilleLigne } = await base.from("cycle").select("regles").eq("email", email).eq("jour", jourPlus(-1)).maybeSingle();
    if (!veilleLigne?.regles) {
      const { data: suivants } = await base
        .from("cycle")
        .select("jour, regles, symptomes")
        .eq("email", email)
        .gt("jour", jour)
        .lte("jour", jourPlus(15))
        .order("jour");
      const parJour = new Map((suivants ?? []).map((l) => [l.jour as string, l]));
      for (let k = 1; k <= 15; k++) {
        const l = parJour.get(jourPlus(k));
        if (!l?.regles) break;
        const reste = ((l.symptomes as string[] | null) ?? []).length;
        if (reste) await base.from("cycle").update({ regles: false, flux: null }).eq("email", email).eq("jour", l.jour);
        else await base.from("cycle").delete().eq("email", email).eq("jour", l.jour);
        retires++;
      }
    }
  }

  revalidatePath("/journal");
  if (retires) return `C’est noté. J’ai aussi retiré les ${retires} jours de règles qui suivaient.`;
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
