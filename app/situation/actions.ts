"use server";

import { redirect } from "next/navigation";
import { clientAdmin } from "@/lib/supabase";
import { abonneConnecte } from "@/lib/acces";
import { maladies } from "../savoir/donnees";

async function situationActuelle(email: string): Promise<string[]> {
  const { data } = await clientAdmin()
    .from("abonnes")
    .select("pathologies")
    .eq("email", email.toLowerCase())
    .maybeSingle();
  return data?.pathologies?.length ? data.pathologies : ["hashimoto"];
}

// Page « Ma situation » : maladies simples + cases des groupes (ex. diabète).
// Les types déjà choisis dans un groupe coché sont conservés ; un groupe décoché est retiré.
export async function enregistrerSituation(donnees: FormData) {
  const { email } = await abonneConnecte();
  const actuelles = await situationActuelle(email);

  if (donnees.get("accord") !== "oui") {
    redirect("/situation?erreur=1");
  }

  const choisies = donnees
    .getAll("maladie")
    .map(String)
    .filter((m) => maladies.some((x) => x.id === m && x.disponible && !x.groupe));

  const groupesCoches = Array.from(new Set(donnees.getAll("groupe").map(String))).filter((g) =>
    maladies.some((x) => x.groupe === g && x.disponible),
  );
  const gardees = actuelles.filter((id) => maladies.some((x) => x.id === id && x.groupe && groupesCoches.includes(x.groupe)));
  const groupeSansType = groupesCoches.find(
    (g) => !gardees.some((id) => maladies.some((x) => x.id === id && x.groupe === g)),
  );

  const choix = Array.from(new Set([...choisies, ...gardees]));

  if (choix.length === 0) {
    // Seul un groupe sans type est coché : on laisse choisir le type avant d'enregistrer
    redirect(groupeSansType ? `/situation/${groupeSansType}` : "/situation?erreur=1");
  }

  const { error } = await clientAdmin()
    .from("abonnes")
    .update({ pathologies: choix })
    .eq("email", email.toLowerCase());

  if (error) {
    console.error("situation", error.message);
    redirect("/situation?erreur=2");
  }

  redirect(groupeSansType ? `/situation/${groupeSansType}` : "/savoir");
}

// Page d'un groupe (ex. diabète : type 1 ou type 2). Les autres choix sont conservés.
export async function enregistrerGroupe(donnees: FormData) {
  const { email } = await abonneConnecte();
  const groupe = String(donnees.get("groupe") ?? "");
  const idsGroupe = maladies.filter((x) => x.groupe === groupe && x.disponible).map((x) => x.id);

  if (idsGroupe.length === 0) {
    redirect("/situation");
  }

  const actuelles = await situationActuelle(email);
  const choisies = donnees
    .getAll("maladie")
    .map(String)
    .filter((m) => idsGroupe.includes(m));
  const gardees = actuelles.filter((id) => !idsGroupe.includes(id));
  const choix = Array.from(new Set([...gardees, ...choisies]));

  if (choix.length === 0 || donnees.get("accord") !== "oui") {
    redirect(`/situation/${groupe}?erreur=1`);
  }

  const { error } = await clientAdmin()
    .from("abonnes")
    .update({ pathologies: choix })
    .eq("email", email.toLowerCase());

  if (error) {
    console.error("situation groupe", error.message);
    redirect(`/situation/${groupe}?erreur=2`);
  }

  redirect(`/situation?groupe=${groupe}`);
}
