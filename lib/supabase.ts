import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const URL_SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const CLE_PUBLIQUE = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function clientSupabase() {
  const stock = await cookies();
  return createServerClient(URL_SUPABASE, CLE_PUBLIQUE, {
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

export function clientAdmin() {
  return createClient(URL_SUPABASE, process.env.SUPABASE_SERVICE_ROLE_KEY!);
}
