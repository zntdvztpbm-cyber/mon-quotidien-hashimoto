import { clientAdmin, clientSupabase } from "@/lib/supabase";

// Sexe de la personne connectée (pour accorder les textes au masculin), sinon null.
export async function GET() {
  const supabase = await clientSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return Response.json({ sexe: null });
  const { data } = await clientAdmin().from("abonnes").select("sexe").eq("email", user.email.toLowerCase()).maybeSingle();
  return Response.json({ sexe: (data?.sexe as string | null) ?? null }, { headers: { "Cache-Control": "private, no-store" } });
}
