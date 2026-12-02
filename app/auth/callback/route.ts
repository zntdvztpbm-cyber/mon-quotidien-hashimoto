import { NextResponse } from "next/server";
import { clientSupabase } from "@/lib/supabase";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");

  if (code) {
    const supabase = await clientSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL("/espace", url.origin));
    }
  }

  return NextResponse.redirect(new URL("/connexion", url.origin));
}
