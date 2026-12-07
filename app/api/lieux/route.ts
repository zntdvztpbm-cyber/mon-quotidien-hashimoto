import { NextResponse, after } from "next/server";
import { clientAdmin } from "@/lib/supabase";
import { deduireRegimes, fusionnerRegimes, depuisOsm, requeteOverpass, resumer, type Lieu, type Resume } from "@/lib/lieux";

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

const CARRES = new Map<string, { lieux: Lieu[]; maj: number; lu: number }>();
if (CARRES.size > 3000) CARRES.clear();

let memoireAjouts: { quand: number; carte: Map<string, Lieu["regimes"]> } | null = null;
async function regimesAjoutes() {
  if (memoireAjouts && Date.now() - memoireAjouts.quand < 60 * 1000) return memoireAjouts.carte;
  const { data } = await clientAdmin().from("lieux_infos").select("lieu, regimes").not("regimes", "is", null).limit(10000);
  const carte = new Map((data ?? []).map((d) => [d.lieu as string, d.regimes as Lieu["regimes"]]));
  memoireAjouts = { quand: Date.now(), carte };
  return carte;
}

// --- Carte dézoomée : des bulles avec un nombre, regroupées par grandes zones.
let memoireResumes: { quand: number; lignes: { i: number; j: number; r: Resume }[] } | null = null;

async function tousLesResumes() {
  if (memoireResumes && Date.now() - memoireResumes.quand < 10 * 60 * 1000) return memoireResumes.lignes;
  const admin = clientAdmin();
  const lignes: { i: number; j: number; r: Resume }[] = [];
  for (let debut = 0; ; debut += 1000) {
    const { data, error } = await admin.from("osm_cases").select("cle, resume").not("resume", "is", null).order("cle").range(debut, debut + 999);
    if (error || !data) break;
    for (const d of data) {
      const [i, j] = String(d.cle).split("_").map(Number);
      lignes.push({ i, j, r: d.resume as Resume });
    }
    if (data.length < 1000) break;
  }
  const { data: membres } = await admin.from("lieux").select("type, lat, lon, regimes").limit(5000);
  for (const m of (membres ?? []) as Pick<Lieu, "type" | "lat" | "lon" | "regimes">[]) {
    const r = resumer([m]);
    if (r) lignes.push({ i: Math.floor(m.lat * CASE), j: Math.floor(m.lon * CASE), r });
  }
  memoireResumes = { quand: Date.now(), lignes };
  return lignes;
}

async function grappes(s: number, w: number, n: number, e: number, pas: number) {
  const zones = new Map<string, { lat: number; lon: number; poids: number; c: Record<string, number> }>();
  for (const { i, j, r } of await tousLesResumes()) {
    if ((i + 1) / CASE < s || i / CASE > n || (j + 1) / CASE < w || j / CASE > e) continue;
    const cle = `${Math.floor(r.lat / pas)}_${Math.floor(r.lon / pas)}`;
    const z = zones.get(cle) ?? { lat: 0, lon: 0, poids: 0, c: {} };
    const poids = Object.values(r.c).reduce((a, b) => a + b, 0);
    z.lat += r.lat * poids;
    z.lon += r.lon * poids;
    z.poids += poids;
    for (const [k, v] of Object.entries(r.c)) z.c[k] = (z.c[k] ?? 0) + v;
    zones.set(cle, z);
  }
  return [...zones.values()].map((z) => ({ lat: z.lat / z.poids, lon: z.lon / z.poids, c: z.c }));
}

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const p = params.get("bbox")?.split(",").map(Number) ?? [];
  if (p.length !== 4 || p.some((x) => !Number.isFinite(x))) return NextResponse.json({ erreur: "zone" }, { status: 400 });
  const pas = Number(params.get("pas"));
  if (pas > 0) {
    const liste = await grappes(p[0], p[1], p[2], p[3], Math.min(Math.max(pas, 0.05), 20));
    return NextResponse.json({ grappes: liste }, { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400" } });
  }
  const [s, w, n, e] = p;
  if (n - s > 1.6 || e - w > 2.4) return NextResponse.json({ tropLarge: true, lieux: [] });

  const cases: { cle: string; i: number; j: number }[] = [];
  for (let i = Math.floor(s * CASE); i <= Math.floor(n * CASE); i++)
    for (let j = Math.floor(w * CASE); j <= Math.floor(e * CASE); j++) cases.push({ cle: `${i}_${j}`, i, j });
  if (cases.length > 400) return NextResponse.json({ tropLarge: true, lieux: [] });

  const admin = clientAdmin();
  // Les carrés déjà lus restent 10 minutes en mémoire du serveur : pas besoin de les relire dans la base.
  const memoire = new Map<string, { lieux: Lieu[]; maj: number }>();
  for (const c of cases) {
    const m = CARRES.get(c.cle);
    if (m && Date.now() - m.lu < 10 * 60 * 1000) memoire.set(c.cle, m);
  }
  const aLire = cases.filter((c) => !memoire.has(c.cle)).map((c) => c.cle);
  for (let k = 0; k < aLire.length; k += 60) {
    const { data } = await admin.from("osm_cases").select("cle, lieux, maj").in("cle", aLire.slice(k, k + 60));
    for (const c of data ?? []) {
      const v = { lieux: c.lieux as Lieu[], maj: new Date(c.maj).getTime(), lu: Date.now() };
      memoire.set(c.cle as string, v);
      CARRES.set(c.cle as string, v);
    }
  }
  const aCharger = cases.filter((c) => !memoire.has(c.cle) || Date.now() - memoire.get(c.cle)!.maj > FRAIS);

  // Zones jamais chargées (souvent la campagne ou la mer, sans aucun lieu) : on répond tout de suite
  // avec ce qu'on a, et on interroge OpenStreetMap après la réponse, sans faire attendre la personne.
  const manquantes = aCharger.filter((c) => !memoire.has(c.cle)).map((c) => c.cle);
  const indisponible = false;
  if (aCharger.length) {
    after(async () => {
      const is = aCharger.map((c) => c.i);
      const js = aCharger.map((c) => c.j);
      const trouves = await depuisOpenStreetMap(Math.min(...is) / CASE, Math.min(...js) / CASE, (Math.max(...is) + 1) / CASE, (Math.max(...js) + 1) / CASE);
      if (!trouves) return;
      const parCase = new Map<string, Lieu[]>(aCharger.map((c) => [c.cle, []]));
      for (const l of trouves) parCase.get(cleCase(l.lat, l.lon))?.push(l);
      const maj = new Date().toISOString();
      for (const [cle, lieux] of parCase) CARRES.set(cle, { lieux, maj: Date.now(), lu: Date.now() });
      await admin.from("osm_cases").upsert([...parCase].map(([cle, lieux]) => ({ cle, lieux, resume: resumer(lieux), maj })));
    });
  }
  const osm = cases.flatMap((c) => memoire.get(c.cle)?.lieux ?? []);
  const [membres] = await Promise.all([
    // Lieux des membres : sur les mêmes carrés que ceux d'OpenStreetMap (et pas seulement la zone exacte
    // demandée, trop étroite quand on zoome beaucoup).
    admin
      .from("lieux")
      .select("id, nom, type, lat, lon, regimes, adresse")
      .gte("lat", Math.floor(s * CASE) / CASE)
      .lte("lat", (Math.floor(n * CASE) + 1) / CASE)
      .gte("lon", Math.floor(w * CASE) / CASE)
      .lte("lon", (Math.floor(e * CASE) + 1) / CASE)
      .limit(1000),
  ]);

  const tous: Lieu[] = [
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

  // Régimes ajoutés par les membres (peu nombreux : gardés une minute en mémoire), puis tri :
  // seulement la zone demandée et, si on les précise, les régimes voulus. La réponse reste légère.
  const ajouts = await regimesAjoutes();
  const voulus = (params.get("regimes") ?? "").split(",").filter(Boolean);
  const lieux = tous.filter((l) => {
    if (l.lat < s || l.lat > n || l.lon < w || l.lon > e) return false;
    const ajout = ajouts.get(l.cle);
    l.regimes = deduireRegimes(fusionnerRegimes(l.regimes, ajout as Record<string, string> | undefined));
    return !voulus.length || voulus.some((r) => l.regimes[r]);
  });

  if (lieux.length) {
    const cles = lieux.map((l) => l.cle);
    // Par paquets de 200, pour ne pas dépasser la longueur maximale d'une requête.
    const paquets: string[][] = [];
    for (let k = 0; k < cles.length; k += 200) paquets.push(cles.slice(k, k + 200));
    const [avisListe, photosListe, infosListe] = await Promise.all([
      Promise.all(paquets.map((pq) => admin.from("lieux_avis").select("lieu, note, souci").in("lieu", pq))),
      Promise.all(paquets.map((pq) => admin.from("lieux_photos").select("lieu, url").in("lieu", pq))),
      Promise.all(paquets.map((pq) => admin.from("lieux_infos").select("lieu, instagram, cuisine, regimes, precision, nom, type, adresse, lat, lon, site, tel").in("lieu", pq))),
    ]);
    const infos = new Map(infosListe.flatMap((r) => r.data ?? []).map((p) => [p.lieu as string, p as { instagram: string | null; cuisine: string | null; regimes: Record<string, string> | null; precision: string | null; nom: string | null; type: string | null; adresse: string | null; lat: number | null; lon: number | null; site: string | null; tel: string | null }]));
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
      const info = infos.get(l.cle);
      if (info?.instagram) l.instagram = info.instagram;
      // Corrections des membres (« Modifier cet établissement ») : elles passent avant OpenStreetMap.
      if (info?.cuisine) l.cuisine = [info.cuisine];
      if (info?.nom) l.nom = info.nom;
      if (info?.type) l.type = info.type;
      if (info?.adresse) l.adresse = info.adresse;
      if (info?.lat != null && info?.lon != null) {
        l.lat = info.lat;
        l.lon = info.lon;
      }
      if (info?.site) l.site = info.site;
      if (info?.tel) l.tel = info.tel;
      // Régimes signalés par les membres (ex. pâtisseries sans gluten) : ils complètent OpenStreetMap.
      if (info?.regimes) l.regimes = deduireRegimes(fusionnerRegimes(l.regimes, info.regimes));
      if (info?.precision) l.precision = info.precision;
    }
  }

  // On ne garde pas en cache une réponse incomplète (serveur OpenStreetMap indisponible).
  return NextResponse.json(
    { lieux, indisponible, manquantes },
    { headers: { "Cache-Control": manquantes.length ? "no-store" : "public, s-maxage=300, stale-while-revalidate=3600" } },
  );
}
