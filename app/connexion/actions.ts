"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { clientAdmin, clientSansSession, clientSupabase } from "@/lib/supabase";

export type Etat = { etape: "email" | "code"; email: string; message: string };

const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function demanderConnexion(_avant: Etat, donnees: FormData): Promise<Etat> {
  const email = String(donnees.get("email") ?? "").trim().toLowerCase();

  if (!FORMAT_EMAIL.test(email)) {
    return { etape: "email", email, message: "Entre une adresse email valide." };
  }

  const { data } = await clientAdmin().from("abonnes").select("statut").eq("email", email).maybeSingle();

  if (data?.statut === "actif" || data?.statut === "gratuit") {
    const enTetes = await headers();
    const origine = `https://${enTetes.get("host")}`;
    const supabase = clientSansSession();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true, emailRedirectTo: `${origine}/auth/retour` },
    });
    if (error) {
      return { etape: "email", email, message: "L’envoi n’a pas fonctionné : " + error.message };
    }
  }

  return {
    etape: "code",
    email,
    message: "Si cette adresse correspond à un compte Alliée, tu vas recevoir un message pour te connecter.",
  };
}

export async function verifierCode(_avant: string, donnees: FormData): Promise<string> {
  const email = String(donnees.get("email") ?? "").trim().toLowerCase();
  const code = String(donnees.get("code") ?? "").replace(/\s/g, "");

  if (!FORMAT_EMAIL.test(email) || !/^\d{6,8}$/.test(code)) {
    return "Le code doit contenir uniquement des chiffres.";
  }

  const supabase = await clientSupabase();
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
  if (error) {
    return "Ce code n’est pas valide ou a expiré. Demande-en un nouveau.";
  }

  await memoriserStatut(email);
  redirect("/espace");
}

// Petit repère lisible par l'appli (textes des fenêtres « accès complet ») : abonnée ou accès gratuit.
async function memoriserStatut(email: string) {
  const { data } = await clientAdmin().from("abonnes").select("statut, sexe, suivre_position").eq("email", email).maybeSingle();
  (await cookies()).set("alliee_suivi", data?.statut === "actif" && data?.suivre_position ? "1" : "0", { path: "/", maxAge: 31536000, sameSite: "lax" });
  (await cookies()).set("alliee_sexe", data?.sexe === "homme" ? "homme" : data?.sexe === "femme" ? "femme" : "inconnu", { path: "/", maxAge: 31536000, sameSite: "lax" });
  (await cookies()).set("alliee_membre", data?.statut === "actif" ? "actif" : "gratuit", { path: "/", maxAge: 31536000, sameSite: "lax" });
}

export async function connecterMotDePasse(_avant: string, donnees: FormData): Promise<string> {
  const email = String(donnees.get("email") ?? "").trim().toLowerCase();
  const mdp = String(donnees.get("motdepasse") ?? "");
  if (!FORMAT_EMAIL.test(email) || !mdp) return "Entre ton adresse e-mail et ton mot de passe.";
  const supabase = await clientSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password: mdp });
  if (error) return "E-mail ou mot de passe incorrect. Si tu n’as pas encore de mot de passe, reçois un code par e-mail.";
  await memoriserStatut(email);
  redirect("/espace");
}
