"use server";

import { headers } from "next/headers";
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

  if (data?.statut === "actif") {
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
    message: "Si cet email correspond à un abonnement actif, tu vas recevoir un message pour te connecter.",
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

  redirect("/espace");
}
