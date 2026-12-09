"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clientAdmin } from "@/lib/supabase";
import { abonneConnecte } from "@/lib/acces";
import { DETAILS_TRANSIT } from "./transit-donnees";

const jourOk = (j: string) => /^\d{4}-\d{2}-\d{2}$/.test(j) && !Number.isNaN(Date.parse(`${j}T00:00:00Z`));
const uuidOk = (s: string) => /^[0-9a-f-]{36}$/i.test(s);

export async function enregistrerPassage(_: string, donnees: FormData): Promise<string> {
  const { email } = await abonneConnecte();
  const jour = String(donnees.get("jour") ?? "");
  const heure = String(donnees.get("heure") ?? "");
  const id = String(donnees.get("id") ?? "");
  if (!jourOk(jour)) return "Jour invalide.";
  if (!/^\d{2}:\d{2}$/.test(heure)) return "Choisis une heure.";
  const formeBrute = Number(donnees.get("forme"));
  const ligne = {
    email,
    jour,
    heure,
    forme: Number.isInteger(formeBrute) && formeBrute >= 1 && formeBrute <= 7 ? formeBrute : null,
    details: donnees.getAll("details").map(String).filter((d) => DETAILS_TRANSIT.includes(d)),
    note: String(donnees.get("note") ?? "").trim().slice(0, 2000),
  };
  const base = clientAdmin();
  let nouvelId = id;
  if (id && uuidOk(id)) {
    const { error } = await base.from("transit").update(ligne).eq("id", id).eq("email", email);
    if (error) return "L’enregistrement n’a pas marché. Réessaie dans un instant.";
  } else {
    const { data, error } = await base.from("transit").insert(ligne).select("id").single();
    if (error || !data) return "L’enregistrement n’a pas marché. Réessaie dans un instant.";
    nouvelId = data.id as string;
  }
  revalidatePath("/journal");
  redirect(`/journal/transit?jour=${jour}&id=${nouvelId}&ok=${id ? "modifie" : "ajoute"}`);
}

export async function supprimerPassage(donnees: FormData) {
  const { email } = await abonneConnecte();
  const jour = String(donnees.get("jour") ?? "");
  const id = String(donnees.get("id") ?? "");
  if (uuidOk(id)) await clientAdmin().from("transit").delete().eq("id", id).eq("email", email);
  revalidatePath("/journal");
  redirect(`/journal/transit?jour=${jourOk(jour) ? jour : ""}&ok=supprime`);
}
