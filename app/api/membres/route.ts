import { NextResponse } from "next/server";
import { lecteur } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import { CHAMPS_FICHE, bloques, fiche, moiAbonne } from "@/lib/membres";

export const dynamic = "force-dynamic";

// Sans paramètre : une bulle par ville (nombre de membres visibles), jamais de position précise.
// Avec ?ville= : la liste des membres de cette ville, réservée à l'accès complet.
export async function GET(req: Request) {
  const ville = (new URL(req.url).searchParams.get("ville") ?? "").trim().slice(0, 80);
  const admin = clientAdmin();
  const { membre } = await lecteur();
  const moi = await moiAbonne(membre);
  const exclus = moi ? await bloques(moi.id) : new Set<string>();
  if (moi) exclus.add(moi.id);

  if (!ville) {
    const { data } = await admin.from("abonnes").select("membre_id, ville, ville_lat, ville_lon").eq("statut", "actif").eq("visible", true).not("ville_lat", "is", null).limit(20000);
    const villes = new Map<string, { ville: string; lat: number; lon: number; n: number }>();
    for (const l of data ?? []) {
      if (exclus.has(l.membre_id as string)) continue;
      const cle = l.ville as string;
      const v = villes.get(cle) ?? { ville: cle, lat: Number(l.ville_lat), lon: Number(l.ville_lon), n: 0 };
      v.n++;
      villes.set(cle, v);
    }
    return NextResponse.json({ villes: [...villes.values()] });
  }

  if (!moi) return NextResponse.json({ acces: false, membres: [] });
  const { data } = await admin.from("abonnes").select(CHAMPS_FICHE).eq("statut", "actif").eq("visible", true).eq("ville", ville).limit(200);
  const membres = (data ?? []).filter((l) => !exclus.has(l.membre_id as string)).map((l) => fiche(l as never));
  return NextResponse.json({ acces: true, membres });
}
