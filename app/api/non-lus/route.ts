import { NextResponse } from "next/server";
import { lecteur } from "@/lib/acces";
import { nonLus } from "@/lib/membres";

export const dynamic = "force-dynamic";

// Nombre de messages non lus (pour la sonnerie de l'appli ouverte).
export async function GET() {
  const { email } = await lecteur();
  return NextResponse.json({ n: email ? await nonLus(email) : 0 });
}
