// Lieux de la carte : restaurants, cafés, bars, boulangeries, pâtisseries
// qui proposent des options adaptées aux régimes (OpenStreetMap + ajouts des membres).

export type Niveau = "option" | "100";
export type Lieu = {
  cle: string; // "osm:n123", "osm:w45" ou "m:<uuid>"
  nom: string;
  type: string;
  lat: number;
  lon: number;
  regimes: Partial<Record<string, Niveau>>;
  adresse?: string;
  site?: string;
  tel?: string;
  horaires?: string;
  source: "osm" | "membre";
  avis?: { nombre: number; moyenne: number; soucis: number };
  photo?: string;
};

export const REGIMES_LIEUX: { id: string; label: string; osm?: string }[] = [
  { id: "sans-gluten", label: "Sans gluten", osm: "gluten_free" },
  { id: "sans-lactose", label: "Sans lactose", osm: "lactose_free" },
  { id: "vegan", label: "Vegan", osm: "vegan" },
  { id: "vegetarien", label: "Végétarien", osm: "vegetarian" },
  { id: "sans-fodmap", label: "Sans FODMAP" },
];

export const TYPES_LIEUX: { id: string; label: string; pluriel: string }[] = [
  { id: "restaurant", label: "Restaurant", pluriel: "Restaurants" },
  { id: "cafe", label: "Café", pluriel: "Cafés" },
  { id: "bar", label: "Bar", pluriel: "Bars" },
  { id: "boulangerie", label: "Boulangerie", pluriel: "Boulangeries" },
  { id: "patisserie", label: "Pâtisserie", pluriel: "Pâtisseries" },
  { id: "glacier", label: "Glacier", pluriel: "Glaciers" },
  { id: "rapide", label: "Restauration rapide", pluriel: "Restauration rapide" },
];

const AMENITY: Record<string, string> = { restaurant: "restaurant", cafe: "cafe", bar: "bar", pub: "bar", fast_food: "rapide", ice_cream: "glacier" };
const SHOP: Record<string, string> = { bakery: "boulangerie", pastry: "patisserie", confectionery: "patisserie" };

type ElementOsm = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };

export function depuisOsm(e: ElementOsm): Lieu | null {
  const t = e.tags ?? {};
  const lat = e.lat ?? e.center?.lat;
  const lon = e.lon ?? e.center?.lon;
  const type = AMENITY[t.amenity] ?? SHOP[t.shop];
  if (lat == null || lon == null || !type || !t.name) return null;
  const regimes: Lieu["regimes"] = {};
  for (const r of REGIMES_LIEUX) {
    if (!r.osm) continue;
    const v = t["diet:" + r.osm];
    if (v === "only") regimes[r.id] = "100";
    else if (v === "yes" || v === "limited") regimes[r.id] = "option";
  }
  if (!Object.keys(regimes).length) return null;
  const rue = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ");
  const adresse = [rue, [t["addr:postcode"], t["addr:city"]].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  return {
    cle: `osm:${e.type[0]}${e.id}`,
    nom: t.name,
    type,
    lat,
    lon,
    regimes,
    adresse: adresse || undefined,
    site: t.website ?? t["contact:website"],
    tel: t.phone ?? t["contact:phone"],
    horaires: t.opening_hours,
    source: "osm",
  };
}

// Une recherche par régime : chaque clé « diet:… » est indexée, donc rapide même à Paris ou Londres.
// Le tri par type de commerce se fait ensuite dans depuisOsm.
export function requeteOverpass(s: number, w: number, n: number, e: number) {
  const b = `(${s},${w},${n},${e})`;
  const parties = ["vegan", "vegetarian", "gluten_free", "lactose_free"].map((d) => `nwr["diet:${d}"~"^(yes|only|limited)$"]${b};`).join("");
  return `[out:json][timeout:12];(${parties});out center tags 3000;`;
}
