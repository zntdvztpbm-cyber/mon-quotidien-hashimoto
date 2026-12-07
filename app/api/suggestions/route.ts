import { NextResponse } from "next/server";

// Suggestions pendant la frappe (établissements ou adresses), à partir d'OpenStreetMap via Photon,
// prévu pour ce genre de recherche au fil des lettres. Les résultats proches de la carte passent en premier.
type Trait = { geometry: { coordinates: [number, number] }; properties: Record<string, string | undefined> };

const TYPES: Record<string, string> = {
  restaurant: "restaurant",
  cafe: "cafe",
  bar: "bar",
  pub: "bar",
  bakery: "boulangerie",
  pastry: "patisserie",
  confectionery: "patisserie",
  ice_cream: "glacier",
  fast_food: "rapide",
};

const distanceKm = (a: number, b: number, c: number, d: number) => Math.hypot((a - c) * 111, (b - d) * 111 * Math.cos((a * Math.PI) / 180));

export async function GET(req: Request) {
  const u = new URL(req.url).searchParams;
  const q = (u.get("q") ?? "").trim().slice(0, 100);
  const mode = u.get("mode") === "adresse" ? "adresse" : "lieu";
  const lat = Number(u.get("lat"));
  const lon = Number(u.get("lon"));
  const centre = Number.isFinite(lat) && Number.isFinite(lon) && u.get("lat") ? { lat, lon } : null;
  if (q.length < 3) return NextResponse.json({ suggestions: [] });
  try {
    // Seulement autour de l'endroit affiché sur la carte (environ 25 km), jamais dans une autre ville.
    const zone = centre ? `&bbox=${centre.lon - 0.3},${centre.lat - 0.22},${centre.lon + 0.3},${centre.lat + 0.22}` : "";
    const chercher = async (texte: string) => {
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(texte)}&lang=fr&limit=12${zone}${centre ? `&lat=${centre.lat}&lon=${centre.lon}` : ""}`;
      const r = await fetch(url, { headers: { "User-Agent": "Alliee/1.0 (application de nutrition)" }, signal: AbortSignal.timeout(6000), next: { revalidate: 86400 } });
      return ((await r.json()) as { features: Trait[] }).features ?? [];
    };
    let features = await chercher(q);
    // Rien trouvé (faute de frappe, mot en trop comme « pizzeria ») : on réessaie avec les mots importants seuls.
    if (!features.length && mode === "lieu") {
      const mots = q
        .toLowerCase()
        .split(/\s+/)
        .filter((m) => m.length >= 3 && !["pizzeria", "restaurant", "resto", "cafe", "café", "bar", "boulangerie", "patisserie", "pâtisserie", "chez", "les"].includes(m));
      for (const essai of [mots.join(" "), ...mots, ...mots.filter((m) => m.length >= 6).map((m) => m.slice(0, 4))]) {
        if (!essai || essai === q) continue;
        features = await chercher(essai);
        if (features.some((f) => f.properties.name)) break;
      }
    }
    let liste = features
      .map((f) => {
        const p = f.properties;
        const [x, y] = f.geometry.coordinates;
        const rue = [p.housenumber, p.street].filter(Boolean).join(" ");
        const villeCp = [p.postcode, p.city ?? p.town ?? p.village].filter(Boolean).join(" ");
        const adresse = [rue || (mode === "adresse" ? p.name : ""), villeCp].filter(Boolean).join(", ");
        return {
          nom: mode === "lieu" ? (p.name ?? "") : "",
          adresse,
          pays: p.countrycode ?? "",
          type: p.osm_value === "restaurant" && /pizz/i.test(p.name ?? "") ? "pizzeria" : (TYPES[p.osm_value ?? ""] ?? ""),
          lat: y,
          lon: x,
          etablissement: ["amenity", "shop", "tourism", "leisure"].includes(p.osm_key ?? ""),
        };
      })
      .filter((s) => s.adresse && (mode === "adresse" || (s.nom && s.etablissement)));
    if (centre) liste = liste.filter((s) => distanceKm(s.lat, s.lon, centre.lat, centre.lon) < 35);
    const vus = new Set<string>();
    liste = liste.filter((s) => {
      const k = `${s.nom}|${s.adresse}`;
      if (vus.has(k)) return false;
      vus.add(k);
      return true;
    });
    return NextResponse.json({ suggestions: liste.slice(0, 6).map(({ etablissement: _e, ...s }) => s) });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}
