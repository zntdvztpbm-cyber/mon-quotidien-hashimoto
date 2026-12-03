"use server";

import { redirect } from "next/navigation";
import { clientAdmin } from "@/lib/supabase";
import { abonneConnecte } from "@/lib/acces";
import { maladies } from "../savoir/donnees";

export async function enregistrerSituation(donnees: FormData) {
  const { email } = await abonneConnecte();

  const choisies = donnees
    .getAll("maladie")
    .map(String)
    .filter((m) => maladies.some((x) => x.id === m && x.disponible));
  const choix = Array.from(new Set(choisies));

  if (choix.length === 0 || donnees.get("accord") !== "oui") {
    redirect("/situation?erreur=1");
  }

  const { error } = await clientAdmin()
    .from("abonnes")
    .update({ pathologies: choix })
    .eq("email", email.toLowerCase());

  if (error) {
    console.error("situation", error.message);
    redirect("/situation?erreur=2");
  }

  redirect("/savoir");
}
