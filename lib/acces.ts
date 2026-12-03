import { redirect } from "next/navigation";
import { clientAdmin, clientSupabase } from "@/lib/supabase";

export async function abonneConnecte() {
  const supabase = await clientSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) redirect("/connexion");

  const email = user.email.toLowerCase();
  const { data } = await clientAdmin()
    .from("abonnes")
    .select("statut, consentement_journal_le")
    .eq("email", email)
    .maybeSingle();
  if (data?.statut !== "actif") redirect("/connexion");

  return { email, consentement: (data.consentement_journal_le as string | null) ?? null };
}
