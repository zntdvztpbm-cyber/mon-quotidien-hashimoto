// Import hebdomadaire des lieux d'un pays (fichier OpenStreetMap de Geofabrik) dans Supabase.
// Lancé par .github/workflows/import-osm.yml. La carte n'a ensuite plus besoin des serveurs publics.
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { depuisOsm, resumer, type Lieu } from "../lib/lieux.ts";

const [fichier] = process.argv.slice(2);
const URL_SB = (process.env.SUPABASE_URL ?? "").trim().replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "");
const CLE = process.env.SUPABASE_SERVICE_ROLE_KEY!;
if (!fichier || !URL_SB || !CLE) throw new Error("Usage : SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… tsx scripts/import-osm.mts lieux.geojsonseq");

const CASE = 10;
const cases = new Map<string, Lieu[]>();
let total = 0;
const vus = new Set<string>(); // un lieu à la frontière de deux régions n'est compté qu'une fois

function centre(g: { type: string; coordinates: unknown }): [number, number] | null {
  const pts: number[][] = [];
  const parcourir = (x: unknown) => {
    if (Array.isArray(x) && typeof x[0] === "number") pts.push(x as number[]);
    else if (Array.isArray(x)) x.forEach(parcourir);
  };
  parcourir(g.coordinates);
  if (!pts.length) return null;
  const lons = pts.map((p) => p[0]);
  const lats = pts.map((p) => p[1]);
  return [(Math.min(...lats) + Math.max(...lats)) / 2, (Math.min(...lons) + Math.max(...lons)) / 2];
}

const lignes = createInterface({ input: createReadStream(fichier), crlfDelay: Infinity });
for await (const brute of lignes) {
  const ligne = brute.replace(/^\x1e/, "").trim();
  if (!ligne) continue;
  const f = JSON.parse(ligne) as { geometry: { type: string; coordinates: unknown }; properties: Record<string, string> };
  const c = f.geometry && centre(f.geometry);
  if (!c) continue;
  const cle = `${Math.floor(c[0] * CASE)}_${Math.floor(c[1] * CASE)}`;
  if (!cases.has(cle)) cases.set(cle, []); // zone couverte, même sans lieu adapté
  const { "@type": type, "@id": id, ...tags } = f.properties;
  const lieu = depuisOsm({ type: type ?? "node", id: Number(id), lat: c[0], lon: c[1], tags });
  if (lieu && !vus.has(lieu.cle)) {
    vus.add(lieu.cle);
    cases.get(cle)!.push(lieu);
    total++;
  }
}
console.log(`${total} lieux adaptés, ${cases.size} zones`);

const maj = new Date().toISOString();
const lignesSb = [...cases].map(([cle, lieux]) => ({ cle, lieux, resume: resumer(lieux), maj }));
for (let i = 0; i < lignesSb.length; i += 300) {
  const r = await fetch(`${URL_SB}/rest/v1/osm_cases`, {
    method: "POST",
    headers: {
      apikey: CLE,
      // Les nouvelles clés « sb_secret_… » passent seulement par apikey ; les anciennes (JWT) aussi par Authorization.
      ...(CLE.startsWith("sb_") ? {} : { Authorization: `Bearer ${CLE}` }),
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(lignesSb.slice(i, i + 300)),
  });
  if (!r.ok) throw new Error(`Supabase ${r.status} ${await r.text()}`);
}
console.log("Import terminé");
