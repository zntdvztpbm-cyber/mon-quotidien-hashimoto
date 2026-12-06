import { NextResponse } from "next/server";
import { clientAdmin } from "@/lib/supabase";
import { depuisOsm, requeteOverpass, type Lieu } from "@/lib/lieux";

export const maxDuration = 40;

const SERVEURS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

// Les serveurs publics d'OpenStreetMap sont souvent saturés. On découpe donc le monde en
// carrés de 0,1° (environ 10 km) et on garde chaque carré 10 jours dans Supabase :
// une zone n'est demandée à OpenStreetMap qu'une fois par semaine, quel que soit le nombre de visites.
const CASE = 10; // 1 / 0,1°
const FRAIS = 10 * 24 * 3600 * 1000;
const cleCase = (lat: number, lon: number) => `${Math.floor(lat * CASE)}_${Math.floor(lon * CASE)}`;

async function interroger(base: string, requete: string): Promise<Lieu[]> {
  const r = await fetch(base, {
    method: "POST",
    headers: { "User-Agent": "Alliee/1.0 (application de nutrition)", "Content-Type": "application/x-www-form-urlencoded" },
    body: "data=" + encodeURIComponent(requete),
    signal: AbortSignal.timeout(25000),
    cache: "no-store",
  });
  const texte = await r.text();
  if (!r.ok || !texte.startsWith("{")) throw new Error(`${base} ${r.status} ${texte.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(150, 450)}`);
  const json = JSON.parse(texte) as { elements?: unknown[]; remark?: string };
  if (json.remark && /error|timeout|runtime/i.test(json.remark)) throw new Error(`${base} ${json.remark.slice(0, 120)}`);
  return (json.elements ?? []).map((x) => depuisOsm(x as Parameters<typeof depuisOsm>[0])).filter((x): x is Lieu => !!x);
}

// Interroge tous les serveurs en même temps et garde la première bonne réponse.
async function depuisOpenStreetMap(s: number, w: number, n: number, e: number): Promise<Lieu[] | null> {
  const requete = requeteOverpass(s, w, n, e);
  try {
    return await Promise.any(SERVEURS.map((base) => interroger(base, requete)));
  } catch (err) {
    for (const x of (err as AggregateError).errors ?? []) console.error("Overpass", (x as Error).message);
    return null;
  }
}

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams.get("bbox")?.split(",").map(Number) ?? [];
  if (p.length !== 4 || p.some((x) => !Number.isFinite(x))) return NextResponse.json({ erreur: "zone" }, { status: 400 });
  const [s, w, n, e] = p;
  if (n - s > 0.8 || e - w > 1.2) return NextResponse.json({ tropLarge: true, lieux: [] });

  const cases: { cle: string; i: number; j: number }[] = [];
  for (let i = Math.floor(s * CASE); i <= Math.floor(n * CASE); i++)
    for (let j = Math.floor(w * CASE); j <= Math.floor(e * CASE); j++) cases.push({ cle: `${i}_${j}`, i, j });
  if (cases.length > 100) return NextResponse.json({ tropLarge: true, lieux: [] });

  const admin = clientAdmin();
  const { data: enCache } = await admin.from("osm_cases").select("cle, lieux, maj").in("cle", cases.map((c) => c.cle));
  const memoire = new Map((enCache ?? []).map((c) => [c.cle as string, { lieux: c.lieux as Lieu[], maj: new Date(c.maj).getTime() }]));
  const aCharger = cases.filter((c) => !memoire.has(c.cle) || Date.now() - memoire.get(c.cle)!.maj > FRAIS);

  let indisponible = false;
  if (aCharger.length) {
    const is = aCharger.map((c) => c.i);
    const js = aCharger.map((c) => c.j);
    const trouves = await depuisOpenStreetMap(Math.min(...is) / CASE, Math.min(...js) / CASE, (Math.max(...is) + 1) / CASE, (Math.max(...js) + 1) / CASE);
    if (trouves) {
      const parCase = new Map<string, Lieu[]>(aCharger.map((c) => [c.cle, []]));
      for (const l of trouves) parCase.get(cleCase(l.lat, l.lon))?.push(l);
      const maj = new Date().toISOString();
      for (const [cle, lieux] of parCase) memoire.set(cle, { lieux, maj: Date.now() });
      await admin.from("osm_cases").upsert([...parCase].map(([cle, lieux]) => ({ cle, lieux, maj })));
    } else {
      // Serveurs saturés : on montre ce qu'on a déjà, même ancien.
      indisponible = aCharger.some((c) => !memoire.has(c.cle));
    }
  }
  const osm = cases.flatMap((c) => memoire.get(c.cle)?.lieux ?? []);
  const [membres] = await Promise.all([
    admin.from("lieux").select("id, nom, type, lat, lon, regimes, adresse").gte("lat", s).lte("lat", n).gte("lon", w).lte("lon", e).limit(300),
  ]);

  const lieux: Lieu[] = [
    ...osm,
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
    // Par paquets de 200, pour ne pas dépasser la longueur maximale d'une requête.
    const paquets: string[][] = [];
    for (let k = 0; k < cles.length; k += 200) paquets.push(cles.slice(k, k + 200));
    const [avisListe, photosListe, infosListe] = await Promise.all([
      Promise.all(paquets.map((pq) => admin.from("lieux_avis").select("lieu, note, souci").in("lieu", pq))),
      Promise.all(paquets.map((pq) => admin.from("lieux_photos").select("lieu, url").in("lieu", pq))),
      Promise.all(paquets.map((pq) => admin.from("lieux_infos").select("lieu, instagram").in("lieu", pq))),
    ]);
    const insta = new Map(infosListe.flatMap((r) => r.data ?? []).map((p) => [p.lieu as string, p.instagram as string]));
    const data = avisListe.flatMap((r) => r.data ?? []);
    const photo = new Map(photosListe.flatMap((r) => r.data ?? []).map((p) => [p.lieu as string, p.url as string]));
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
      const ig = insta.get(l.cle);
      if (ig) l.instagram = ig;
    }
  }

  // On ne garde pas en cache une réponse incomplète (serveur OpenStreetMap indisponible).
  return NextResponse.json(
    { lieux, indisponible },
    { headers: { "Cache-Control": "no-store" } },
  );
}
