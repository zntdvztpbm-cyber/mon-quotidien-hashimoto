export const dynamic = "force-dynamic";

export async function GET() {
  const noms = Object.keys(process.env)
    .filter((n) => n.includes("SUPA") || n.includes("STRIPE") || n.startsWith("NEXT_PUBLIC"))
    .sort();

  return Response.json({
    noms,
    urlPresente: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    clePubliquePresente: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    cleServeurPresente: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
  });
}
