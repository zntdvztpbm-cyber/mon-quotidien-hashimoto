"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { clientAdmin, clientSupabase } from "@/lib/supabase";
import { NIVEAUX } from "@/lib/besoins";
import { dateNaissance } from "@/lib/profil";
import { regimes, phasesHashimoto, maladiesChoix, gGenes, besoins } from "../app/donnees";

const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function nombre(f: FormData, nom: string, min: number, max: number): number | null {
  const n = Number(String(f.get(nom) ?? "").replace(",", ".").trim());
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}
const choix = (f: FormData, nom: string, permis: { id: string }[]) => f.getAll(nom).map(String).filter((x) => permis.some((p) => p.id === x));

// Crée le compte (e-mail et mot de passe), enregistre toute la fiche en accès gratuit, puis connecte la personne.
export async function creerCompte(f: FormData): Promise<{ message: string }> {
  const email = String(f.get("email") ?? "").trim().toLowerCase();
  const mdp = String(f.get("motdepasse") ?? "");
  const pseudo = String(f.get("pseudo") ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
  const prenom = String(f.get("prenom") ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
  const naissance = dateNaissance(String(f.get("naissance") ?? ""));
  const sexe = ["femme", "homme"].includes(String(f.get("sexe"))) ? String(f.get("sexe")) : null;
  const taille = nombre(f, "taille_cm", 120, 220);
  const poids = nombre(f, "poids_kg", 30, 250);
  const nap = nombre(f, "nap", 1, 2.5);
  const sansCycle = (x: string) => f.get("sexe") !== "homme" || !["sopk", "cycle"].includes(x);
  const maladies = choix(f, "maladie", maladiesChoix).filter(sansCycle);
  const regs = choix(f, "regime", regimes);
  const genes = choix(f, "gene", gGenes).filter(sansCycle);
  const bes = choix(f, "besoin", besoins).filter(sansCycle);
  const phase = String(f.get("phase") ?? "");

  if (!FORMAT_EMAIL.test(email)) return { message: "Entre une adresse e-mail valide." };
  if (mdp.length < 8) return { message: "Ton mot de passe doit faire au moins 8 caractères." };
  if (mdp !== String(f.get("confirmation") ?? "")) return { message: "Les deux mots de passe ne sont pas identiques." };
  if (pseudo.length < 2) return { message: "Ton pseudo doit faire au moins 2 caractères." };
  if (!prenom) return { message: "Indique ton prénom." };
  if (!naissance) return { message: "Vérifie ta date de naissance : Alliée est réservée aux 18 ans et plus." };
  if (!sexe || !taille || !poids || !nap || !NIVEAUX.some((x) => x.valeur === nap)) return { message: "Vérifie tes mesures : sexe, taille en centimètres, poids en kilos et activité." };
  if (!maladies.length) return { message: "Coche au moins une situation." };
  if (!regs.length) return { message: "Coche au moins un régime, ou « Aucun en particulier »." };
  if (f.get("accord") !== "oui") return { message: "Coche la case d’accord pour que je puisse enregistrer ces informations." };

  const admin = clientAdmin();
  const { error: erreurCompte } = await admin.auth.admin.createUser({ email, password: mdp, email_confirm: true });
  if (erreurCompte) {
    if (/already|registered|exists/i.test(erreurCompte.message)) return { message: "Un compte existe déjà avec cette adresse. Connecte-toi avec « Se connecter »." };
    console.error("inscription", erreurCompte.message);
    return { message: "La création du compte n’a pas fonctionné. Réessaie dans un instant." };
  }

  const { data: existant } = await admin.from("abonnes").select("statut").eq("email", email).maybeSingle();
  if (!existant) {
    const { error } = await admin.from("abonnes").insert({ email, statut: "gratuit" });
    if (error) {
      console.error("inscription abonnes", error.message);
      return { message: "La création du compte n’a pas fonctionné. Réessaie dans un instant." };
    }
  }
  const thyroide = maladies.includes("hashimoto") || maladies.includes("basedow");
  await admin
    .from("abonnes")
    .update({
      pseudo,
      prenom,
      date_naissance: naissance,
      annee_naissance: Number(naissance.slice(0, 4)),
      sexe,
      taille_cm: Math.round(taille),
      poids_kg: Math.round(poids * 10) / 10,
      nap,
      pathologies: maladies,
      phase_thyroide: thyroide && phasesHashimoto.some((p) => p.id === phase) ? phase : null,
      regimes: regs.includes("aucun") ? ["aucun"] : regs,
      genes,
      besoins: bes,
      consentement_profil_le: new Date().toISOString(),
    })
    .eq("email", email);

  const photo = f.get("photo");
  if (photo instanceof File && photo.size > 0 && photo.type === "image/jpeg" && photo.size <= 600_000) {
    const chemin = `${crypto.randomUUID()}.jpg`;
    const { error } = await admin.storage.from("profils").upload(chemin, Buffer.from(await photo.arrayBuffer()), { contentType: "image/jpeg" });
    if (!error) await admin.from("abonnes").update({ photo: admin.storage.from("profils").getPublicUrl(chemin).data.publicUrl }).eq("email", email);
  }

  const supabase = await clientSupabase();
  await supabase.auth.signInWithPassword({ email, password: mdp });
  (await cookies()).set("alliee_sexe", sexe, { path: "/", maxAge: 31536000, sameSite: "lax" });
  (await cookies()).set("alliee_membre", existant?.statut === "actif" ? "actif" : "gratuit", { path: "/", maxAge: 31536000, sameSite: "lax" });
  redirect("/espace");
}
