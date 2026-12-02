import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

function variable(nom: string): string {
  const valeur = process.env[nom];
  if (!valeur) throw new Error("Variable manquante : " + nom);
  return valeur;
}

export async function clientSupabase() {
  const stock = await cookies();
  return createServerClient(variable("NEXT_PUBLIC_SUPABASE_URL"), variable("NEXT_PUBLIC_SUPABASE_ANON_KEY"), {
    cookies: {
      getAll() {
        return stock.getAll();
      },
      setAll(liste) {
        try {
          liste.forEach(({ name, value, options }) => stock.set(name, value, options));
        } catch {}
      },
    },
  });
}

export function clientSansSession() {
  return createClient(variable("NEXT_PUBLIC_SUPABASE_URL"), variable("NEXT_PUBLIC_SUPABASE_ANON_KEY"), {
    auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false },
  });
}

export function clientAdmin() {
  return createClient(variable("NEXT_PUBLIC_SUPABASE_URL"), variable("SUPABASE_SERVICE_ROLE_KEY"));
}
