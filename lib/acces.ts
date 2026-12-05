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

// Lecture libre : abonnée connectée, ou visiteuse en aperçu (aucune redirection).
// Pour une visiteuse, la maladie vient du parcours « Commencer » (cookie), sinon Hashimoto.
export async function lecteur(): Promise<{ email: string | null; abonne: boolean; consentement: string | null; pathologies: string[] }> {
  const { cookies } = await import("next/headers");
  const stock = await cookies();
  let parDefaut = ["hashimoto"];
  let depuisParcours = false;
  try {
    const parcours = JSON.parse(decodeURIComponent(stock.get("alliee_parcours")?.value ?? "{}"));
    const m = Array.isArray(parcours.maladies) ? parcours.maladies.filter((x: unknown) => typeof x === "string" && /^[a-z0-9]+$/.test(x)) : [];
    if (m.length) {
      parDefaut = m;
      depuisParcours = true;
    }
  } catch {}
  const choix = stock.get("alliee_maladie")?.value;
  if (!depuisParcours && choix && /^[a-z0-9]+$/.test(choix)) parDefaut = [choix];

  const supabase = await clientSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return { email: null, abonne: false, consentement: null, pathologies: parDefaut };

  const email = user.email.toLowerCase();
  const { data } = await clientAdmin()
    .from("abonnes")
    .select("statut, consentement_journal_le, pathologies")
    .eq("email", email)
    .maybeSingle();
  if (data?.statut !== "actif") return { email: null, abonne: false, consentement: null, pathologies: parDefaut };
  const pathologies = (data.pathologies as string[] | null)?.length ? (data.pathologies as string[]) : ["hashimoto"];
  return { email, abonne: true, consentement: (data.consentement_journal_le as string | null) ?? null, pathologies };
}
