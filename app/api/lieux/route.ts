import { NextResponse } from "next/server";
import { clientAdmin } from "@/lib/supabase";
import { depuisOsm, requeteOverpass, type Lieu } from "@/lib/lieux";

export const maxDuration = 40;

const SERVEURS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

// On arrondit la zone vers l'extérieur pour que deux personnes au même endroit partagent le cache.
const pas = 0.05;
const bas = (x: number) => Math.floor(x / pas) * pas;
const haut = (x: number) => Math.ceil(x / pas) * pas;

async function depuisOpenStreetMap(s: number, w: number, n: number, e: number): Promise<Lieu[] | null> {
  const url = (base: string) => `${base}?data=${encodeURIComponent(requeteOverpass(s, w, n, e))}`;
  for (const base of SERVEURS) {
    try {
      const r = await fetch(url(base), {
        headers: { "User-Agent": "Alliee/1.0 (application de nutrition)" },
        signal: AbortSignal.timeout(13000),
        next: { revalidate: 86400 },
      });
      if (!r.ok) {
        console.error("Overpass", base, r.status);
        continue;
      }
      const json = (await r.json()) as { elements?: unknown[]; remark?: string };
      if (json.remark && !json.elements?.length) {
        console.error("Overpass", base, json.remark.slice(0, 200));
        continue;
      }
      return (json.elements ?? []).map((x) => depuisOsm(x as Parameters<typeof depuisOsm>[0])).filter((x): x is Lieu => !!x);
    } catch (e) {
      console.error("Overpass", base, (e as Error).message);
    }
  }
  return null;
}

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams.get("bbox")?.split(",").map(Number) ?? [];
  if (p.length !== 4 || p.some((x) => !Number.isFinite(x))) return NextResponse.json({ erreur: "zone" }, { status: 400 });
  const [s, w, n, e] = [bas(p[0]), bas(p[1]), haut(p[2]), haut(p[3])].map((x) => Number(x.toFixed(2)));
  if (n - s > 0.8 || e - w > 1.2) return NextResponse.json({ tropLarge: true, lieux: [] });

  const admin = clientAdmin();
  const [osm, membres] = await Promise.all([
    depuisOpenStreetMap(s, w, n, e),
    admin.from("lieux").select("id, nom, type, lat, lon, regimes, adresse").gte("lat", s).lte("lat", n).gte("lon", w).lte("lon", e).limit(300),
  ]);

  const lieux: Lieu[] = [
    ...(osm ?? []),
    ...((membres.data ?? []) as { id: string; nom: string; type: string; lat: number; lon: number; regimes: Lieu["regimes"]; adresse: string | null }[]).map((m) => ({
      cle: "m:" + m.id,
      nom: m.nom,
      type: m.type,
      lat: m.lat,
      lon: m.lon,
      regimes: m.regimes ?? {},
      adresse: m.adresse ?? undefined,
      source: "membre" as const,
    })),
  ];

  if (lieux.length) {
    const cles = lieux.map((l) => l.cle);
    const [{ data }, photos] = await Promise.all([
      admin.from("lieux_avis").select("lieu, note, souci").in("lieu", cles),
      admin.from("lieux_photos").select("lieu, url").in("lieu", cles),
    ]);
    const photo = new Map((photos.data ?? []).map((p) => [p.lieu as string, p.url as string]));
    const resume = new Map<string, { nombre: number; total: number; soucis: number }>();
    for (const a of data ?? []) {
      const r = resume.get(a.lieu) ?? { nombre: 0, total: 0, soucis: 0 };
      r.nombre++;
      r.total += Number(a.note) || 0;
      if (a.souci) r.soucis++;
      resume.set(a.lieu, r);
    }
    for (const l of lieux) {
      const r = resume.get(l.cle);
      if (r) l.avis = { nombre: r.nombre, moyenne: Math.round((r.total / r.nombre) * 10) / 10, soucis: r.soucis };
      const ph = photo.get(l.cle);
      if (ph) l.photo = ph;
    }
  }

  // On ne garde pas en cache une réponse incomplète (serveur OpenStreetMap indisponible).
  return NextResponse.json(
    { lieux, indisponible: osm === null },
    { headers: { "Cache-Control": osm === null ? "no-store" : "public, s-maxage=600, stale-while-revalidate=3600" } },
  );
}
