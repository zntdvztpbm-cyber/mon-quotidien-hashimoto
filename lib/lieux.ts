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
  cuisine?: string[];
  description?: string;
  instagram?: string;
  precision?: string;
};

// Types de cuisine OpenStreetMap les plus courants, en français.
const CUISINES: Record<string, string> = {
  pizza: "pizzas", italian: "italienne", french: "française", regional: "régionale", burger: "burgers", sushi: "sushis",
  japanese: "japonaise", chinese: "chinoise", vietnamese: "vietnamienne", thai: "thaïlandaise", indian: "indienne",
  lebanese: "libanaise", mexican: "mexicaine", asian: "asiatique", korean: "coréenne", kebab: "kebabs", crepe: "crêpes",
  sandwich: "sandwichs", salad: "salades", coffee_shop: "café", cake: "gâteaux", pastry: "pâtisseries", bakery: "boulangerie",
  ice_cream: "glaces", brunch: "brunch", breakfast: "petit-déjeuner", seafood: "poissons et fruits de mer", greek: "grecque",
  spanish: "espagnole", tapas: "tapas", moroccan: "marocaine", african: "africaine", mediterranean: "méditerranéenne",
  vegan: "vegan", vegetarian: "végétarienne", healthy: "healthy", poke: "poke bowls", bubble_tea: "bubble tea",
  tea: "thé", juice: "jus", steak_house: "viandes", noodle: "nouilles", ramen: "ramen", bagel: "bagels", donut: "donuts",
  chicken: "poulet", fish_and_chips: "fish and chips", american: "américaine", turkish: "turque", portuguese: "portugaise",
  peruvian: "péruvienne", brazilian: "brésilienne", caribbean: "antillaise", creole: "créole",
};

// Phrase qui explique ce que le lieu propose pour un régime.
export function phraseRegime(id: string, niveau: Niveau) {
  const r = REGIMES_LIEUX.find((x) => x.id === id);
  const nom = (r?.label ?? id).toLowerCase();
  return niveau === "100"
    ? `Tout est ${nom} : la carte entière est adaptée.`
    : `Propose des plats ${nom}, mais pas toute la carte : demande lesquels en commandant.`;
}

export function nettoyerInstagram(v?: string) {
  if (!v) return undefined;
  const m = v.trim().match(/(?:instagram\.com\/)?@?([A-Za-z0-9._]{1,30})\/?(?:\?.*)?$/);
  return m ? m[1] : undefined;
}

// Ce qui est vegan est forcément végétarien et sans lactose (aucun produit animal) :
// un lieu 100 % vegan compte aussi comme 100 % végétarien et 100 % sans lactose, une option vegan comme une option.
export function deduireRegimes(r: Partial<Record<string, Niveau>>): Partial<Record<string, Niveau>> {
  const v = r["vegan"];
  if (!v) return r;
  const sortie = { ...r };
  for (const id of ["vegetarien", "sans-lactose"]) if (!sortie[id] || (sortie[id] !== "100" && v === "100")) sortie[id] = v;
  return sortie;
}

// Régimes corrigés par un membre : ils complètent ceux d'OpenStreetMap, et « non » retire un régime affiché à tort.
export function fusionnerRegimes(base: Partial<Record<string, Niveau>>, ajout: Record<string, string> | null | undefined): Partial<Record<string, Niveau>> {
  if (!ajout) return base;
  const sortie: Record<string, string | undefined> = { ...base, ...ajout };
  for (const [k, v] of Object.entries(sortie)) if (v !== "option" && v !== "100") delete sortie[k];
  return sortie as Partial<Record<string, Niveau>>;
}

export const REGIMES_LIEUX: { id: string; label: string; osm?: string }[] = [
  { id: "sans-gluten", label: "Sans gluten", osm: "gluten_free" },
  { id: "sans-lactose", label: "Sans lactose", osm: "lactose_free" },
  { id: "vegan", label: "Vegan", osm: "vegan" },
  { id: "vegetarien", label: "Végétarien", osm: "vegetarian" },
  { id: "paleo", label: "Paléo", osm: "paleo" },
  { id: "keto", label: "Cétogène" },
  { id: "sans-fodmap", label: "Sans FODMAP" },
];

export const TYPES_LIEUX: { id: string; label: string; pluriel: string }[] = [
  { id: "restaurant", label: "Restaurant", pluriel: "Restaurants" },
  { id: "pizzeria", label: "Pizzeria", pluriel: "Pizzerias" },
  { id: "cafe", label: "Café", pluriel: "Cafés" },
  { id: "bar", label: "Bar", pluriel: "Bars" },
  { id: "boulangerie", label: "Boulangerie", pluriel: "Boulangeries" },
  { id: "patisserie", label: "Pâtisserie", pluriel: "Pâtisseries" },
  { id: "boulangerie-patisserie", label: "Boulangerie-pâtisserie", pluriel: "Boulangeries-pâtisseries" },
  { id: "glacier", label: "Glacier", pluriel: "Glaciers" },
  { id: "rapide", label: "Fast-food", pluriel: "Fast-foods" },
];

const AMENITY: Record<string, string> = { restaurant: "restaurant", cafe: "cafe", bar: "bar", pub: "bar", fast_food: "rapide", ice_cream: "glacier" };
const SHOP: Record<string, string> = { bakery: "boulangerie", pastry: "patisserie", confectionery: "patisserie" };

type ElementOsm = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };

export function depuisOsm(e: ElementOsm): Lieu | null {
  const t = e.tags ?? {};
  const lat = e.lat ?? e.center?.lat;
  const lon = e.lon ?? e.center?.lon;
  // Restaurant dont la cuisine est la pizza : rangé en pizzeria.
  const type = t.amenity === "restaurant" && /(^|;)\s*pizza/.test(t.cuisine ?? "") ? "pizzeria" : (AMENITY[t.amenity] ?? SHOP[t.shop]);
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
    site: [t.website, t["contact:website"]].find((x) => x && !/instagram\.com\//i.test(x)),
    tel: t.phone ?? t["contact:phone"],
    horaires: t.opening_hours,
    cuisine: t.cuisine
      ? t.cuisine.split(";").map((c) => CUISINES[c.trim()] ?? "").filter(Boolean).slice(0, 4)
      : undefined,
    description: t["description:fr"] ?? t.description,
    // Instagram : la case dédiée, ou le « site » quand c'est en fait la page Instagram du lieu.
    instagram: nettoyerInstagram(
      t["contact:instagram"] ?? t.instagram ?? [t.website, t["contact:website"]].find((x) => x && /instagram\.com\//i.test(x)),
    ),
    source: "osm",
  };
}

// Une recherche par régime : chaque clé « diet:… » est indexée, donc rapide même à Paris ou Londres.
// Le tri par type de commerce se fait ensuite dans depuisOsm.
export function requeteOverpass(s: number, w: number, n: number, e: number) {
  const b = `(${s},${w},${n},${e})`;
  const parties = ["vegan", "vegetarian", "gluten_free", "lactose_free", "paleo"].map((d) => `nwr["diet:${d}"~"^(yes|only|limited)$"]${b};`).join("");
  return `[out:json][timeout:12];(${parties});out center tags 3000;`;
}

// Résumé d'une zone, pour la carte dézoomée : combien de lieux par type et par régimes,
// et leur position moyenne. Clé : "type|regime,regime!" (« ! » = 100 % spécialisé).
export type Resume = { lat: number; lon: number; c: Record<string, number> };

export const cleCombo = (l: Pick<Lieu, "type" | "regimes">) =>
  `${l.type}|${Object.entries(deduireRegimes(l.regimes))
    .map(([r, n]) => (n === "100" ? r + "!" : r))
    .sort()
    .join(",")}`;

export function resumer(lieux: Pick<Lieu, "type" | "regimes" | "lat" | "lon">[]): Resume | null {
  if (!lieux.length) return null;
  const c: Record<string, number> = {};
  let lat = 0;
  let lon = 0;
  for (const l of lieux) {
    const k = cleCombo(l);
    c[k] = (c[k] ?? 0) + 1;
    lat += l.lat;
    lon += l.lon;
  }
  return { lat: lat / lieux.length, lon: lon / lieux.length, c };
}

// Nombre de lieux d'un résumé qui correspondent aux filtres choisis.
export function compter(c: Record<string, number>, regimes: string[], types: string[], specialises: boolean) {
  let n = 0;
  for (const [k, v] of Object.entries(c)) {
    const [type, liste] = k.split("|");
    if (types.length && !correspondType(type, types)) continue;
    const items = liste ? liste.split(",") : [];
    // Résumés enregistrés avant la règle « vegan = végétarien et sans lactose » : on l'applique ici aussi.
    for (const it of [...items]) if (it === "vegan" || it === "vegan!") items.push(it.replace("vegan", "vegetarien"), it.replace("vegan", "sans-lactose"));
    const ok = items.some((it) => {
      const cent = it.endsWith("!");
      const id = cent ? it.slice(0, -1) : it;
      return (!regimes.length || regimes.includes(id)) && (!specialises || cent);
    });
    if (ok) n += v;
  }
  return n;
}

// Choix proposés aux membres quand OpenStreetMap ne connaît pas la cuisine d'un lieu.
export const CUISINES_CHOIX = [
  "française", "italienne", "pizzas", "méditerranéenne", "libanaise", "marocaine", "grecque", "turque", "espagnole",
  "japonaise", "chinoise", "vietnamienne", "thaïlandaise", "coréenne", "indienne", "asiatique", "fusion",
  "mexicaine", "américaine", "burgers", "africaine", "antillaise", "brunch", "crêpes", "poke bowls", "salades",
  "sandwichs", "healthy", "café", "pâtisseries", "boulangerie", "glaces",
];

// Filtre par type : une boulangerie-pâtisserie apparaît aussi avec « Boulangeries » ou « Pâtisseries ».
export function correspondType(type: string, types: string[]) {
  if (types.includes(type)) return true;
  return type === "boulangerie-patisserie" && (types.includes("boulangerie") || types.includes("patisserie"));
}
