// Liste de courses : recettes choisies et ingrédients « déjà chez moi », gardés sur l'appareil.
export const CLE_COURSES = "alliee-courses";
export const CLE_DEJA = "alliee-courses-deja";

export function lireListe(cle: string): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(cle) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
export function ecrireListe(cle: string, v: string[]) {
  try {
    localStorage.setItem(cle, JSON.stringify(v));
    window.dispatchEvent(new Event("alliee:courses"));
  } catch {}
}

export type Article = { nom: string; quantite: number | null; unite: string; texte: string; recettes: string[] };

const FRACTIONS: Record<string, number> = { "½": 0.5, "¼": 0.25, "¾": 0.75 };

// « Saumon 120 g » → Saumon, 120, g ; « Citron ½ » → Citron, 0,5 ; « Kiwi 80 g en dessert » → Kiwi, 80, g.
export function decouper(ingredient: string): { nom: string; quantite: number | null; unite: string } {
  const sans = ingredient.replace(/\s*\(.*?\)\s*/g, " ").trim();
  const m = sans.match(/^(.*?)\s+(\d+(?:,\d+)?|[½¼¾])\s*(kg|g|ml|cl|l)?(?=\s|$)/i);
  if (!m) return { nom: sans, quantite: null, unite: "" };
  const q = FRACTIONS[m[2]] ?? Number(m[2].replace(",", "."));
  return { nom: m[1].trim(), quantite: q, unite: (m[3] ?? "").toLowerCase() };
}

const cle = (nom: string) => nom.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();

// Additionne les ingrédients identiques (même nom et même unité) de plusieurs recettes.
export function regrouper(recettes: { titre: string; ingredients: string[] }[]): Article[] {
  const par = new Map<string, Article>();
  for (const r of recettes)
    for (const i of r.ingredients) {
      const d = decouper(i);
      const k = cle(d.nom) + "|" + d.unite + "|" + (d.quantite === null ? "x" : "");
      const a = par.get(k);
      if (a) {
        if (a.quantite !== null && d.quantite !== null) a.quantite += d.quantite;
        if (!a.recettes.includes(r.titre)) a.recettes.push(r.titre);
      } else par.set(k, { ...d, texte: i, recettes: [r.titre] });
    }
  return [...par.values()].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}

export function quantiteLisible(a: Article): string {
  if (a.quantite === null) return "";
  const q = a.quantite;
  if (!a.unite) return q === 0.5 ? "½" : q === 0.25 ? "¼" : q === 0.75 ? "¾" : String(Math.round(q * 10) / 10).replace(".", ",");
  const arrondi = q >= 20 ? Math.round(q / 5) * 5 : Math.round(q * 2) / 2;
  return String(arrondi).replace(".", ",") + " " + a.unite;
}
