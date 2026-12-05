"use server";

import { revalidatePath } from "next/cache";
import { clientAdmin } from "@/lib/supabase";
import { abonneConnecte } from "@/lib/acces";
import { ACTIVITES, INTENSITES, depenseActivite } from "@/lib/besoins";

function aujourdhuiParis() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());
}

export async function ajouterActivite(donnees: FormData) {
  const { email } = await abonneConnecte();
  const activite = ACTIVITES.find((a) => a.id === String(donnees.get("type")));
  const minutes = Math.round(Number(donnees.get("minutes")));
  const intensite = INTENSITES.find((i) => i.id === String(donnees.get("intensite"))) ?? INTENSITES[1];
  if (!activite || !Number.isFinite(minutes) || minutes < 5 || minutes > 600) return;

  const { data } = await clientAdmin().from("abonnes").select("poids_kg").eq("email", email).maybeSingle();
  const poids = Number(data?.poids_kg) || 60;

  await clientAdmin().from("activites").insert({
    email,
    jour: aujourdhuiParis(),
    type: `${activite.id}|${intensite.id}`,
    minutes,
    kcal: depenseActivite(activite.met * intensite.facteur, minutes, poids),
  });
  revalidatePath("/espace");
  revalidatePath("/recettes");
}

export async function retirerActivite(donnees: FormData) {
  const { email } = await abonneConnecte();
  const id = Number(donnees.get("id"));
  if (!Number.isInteger(id)) return;
  await clientAdmin().from("activites").delete().eq("id", id).eq("email", email);
  revalidatePath("/espace");
  revalidatePath("/recettes");
}
