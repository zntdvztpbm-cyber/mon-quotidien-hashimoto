"use client";
// « Mon frigo » : la personne coche ce qu'elle a, l'appli compose jusqu'à 3 repas équilibrés
// (une protéine, un féculent, des légumes, un dessert), en écartant ce qui est déconseillé pour ses maladies et ses régimes.
import { useMemo, useState } from "react";
import { aliments, type SituationId, type Verdict } from "../compatibilite/avis";
import { GROUPES, INGREDIENTS, type Ingredient } from "./frigo-donnees";

type Avis = { v: Verdict; note: string; maladie: string };

const NOMS: Record<string, string> = {
  coeliaque: "maladie cœliaque", sii: "intestin irritable", hashimoto: "Hashimoto", basedow: "Basedow", lupus: "lupus",
  polyarthrite: "polyarthrite", diabete1: "diabète de type 1", diabete2: "diabète de type 2", sopk: "SOPK",
  crohn: "Crohn", rectocolite: "rectocolite", cancer: "cancer",
};

function quantite(i: Ingredient, facteur: number) {
  if (i.grammes === 0) return "";
  if (i.unite && !i.unite.startsWith("g")) {
    if (i.grammes < 1) return `½ ${i.unite}`;
    const n = i.groupe === "proteine" ? Math.max(1, Math.round(i.grammes * facteur)) : i.grammes;
    return `${n} ${i.unite}`;
  }
  const g = i.grammes * (["extra", "fruit"].includes(i.groupe) ? 1 : facteur);
  return `${g >= 20 ? Math.round(g / 5) * 5 : Math.round(g)} ${i.unite ?? "g"}`;
}

export default function Frigo({ situations, regimes, facteur }: { situations: SituationId[]; regimes: string[]; facteur: number }) {
  const [coches, setCoches] = useState<string[]>([]);
  const [menus, setMenus] = useState<ReturnType<typeof composer> | null>(null);

  // Avis le plus strict parmi les maladies de la personne, pour chaque ingrédient.
  const avis = useMemo(() => {
    const ordre = { v: 0, o: 1, r: 2 };
    const res: Record<string, Avis> = {};
    for (const i of INGREDIENTS) {
      const a = aliments.find((x) => x.nom === i.ref);
      let pire: Avis = { v: "v", note: "", maladie: "" };
      for (const s of situations) {
        if (!a) break;
        const [v, note] = a[s];
        if (ordre[v] > ordre[pire.v]) pire = { v, note, maladie: NOMS[s] ?? s };
      }
      // Régimes choisis : on les applique aussi via l'avis cœliaque (sans gluten) et intestin irritable (sans FODMAP).
      if (a && regimes.includes("sans-gluten") && a.coeliaque[0] === "r") pire = { v: "r", note: a.coeliaque[1], maladie: "sans gluten" };
      if (a && regimes.includes("sans-fodmap") && a.sii[0] === "r") pire = { v: "r", note: a.sii[1], maladie: "sans FODMAP" };
      res[i.id] = pire;
    }
    return res;
  }, [situations, regimes]);

  function exclu(i: Ingredient) {
    if (regimes.includes("vegan") && i.tags.some((t) => ["viande", "poisson", "oeuf", "laitier"].includes(t))) return "vegan";
    if (regimes.includes("vegetarien") && i.tags.some((t) => ["viande", "poisson"].includes(t))) return "végétarien";
    if (regimes.includes("sans-lactose") && i.tags.includes("lactose")) return "sans lactose";
    if (avis[i.id]?.v === "r") return avis[i.id].maladie;
    return null;
  }

  function composer(ids: string[]) {
    const dispo = INGREDIENTS.filter((i) => ids.includes(i.id) && !exclu(i));
    const de = (g: string) => dispo.filter((i) => i.groupe === g);
    const proteines = de("proteine");
    const feculents = de("feculent");
    const legumes = de("legume");
    const desserts = [...de("fruit"), ...de("laitier")];
    const extras = de("extra");
    if (proteines.length + legumes.length + feculents.length < 2) return [];

    const tag = (l: Ingredient[], t: string) => l.some((i) => i.tags.includes(t as never));
    const combos: { score: number; items: Ingredient[] }[] = [];
    for (const p of proteines.length ? proteines : [null]) {
      for (const f of feculents.length ? feculents : [null]) {
        const legs: Ingredient[][] = legumes.length < 2 ? [legumes] : legumes.flatMap((a, x) => legumes.slice(x + 1).map((b) => [a, b]));
        for (const leg of legs) {
          for (const d of desserts.length ? desserts : [null]) {
            const items = [p, f, ...leg, d].filter(Boolean) as Ingredient[];
            let score = 0;
            if (p) score += 3;
            if (f) score += 2;
            score += leg.length * 2;
            if (tag(items, "fer") && (tag(items, "vitc") || extras.some((e) => e.tags.includes("vitc")))) score += 3;
            if (tag(items, "vitd") && (tag(items, "magnesium") || tag(items, "calcium") || extras.some((e) => e.tags.includes("magnesium")))) score += 2;
            if (regimes.includes("anti-inflammatoire") && tag(items, "omega3")) score += 2;
            score -= items.filter((i) => avis[i.id]?.v === "o").length;
            combos.push({ score, items });
          }
        }
      }
    }
    combos.sort((a, b) => b.score - a.score);

    // Trois menus différents : une protéine (ou un féculent) différente à chaque fois.
    const choisis: typeof combos = [];
    const legumesDe = (c: (typeof combos)[number]) => c.items.filter((i) => i.groupe === "legume").map((i) => i.id).join();
    for (const c of combos) {
      const cle = c.items[0]?.id;
      if (choisis.some((x) => x.items[0]?.id === cle || (legumes.length > 2 && legumesDe(x) === legumesDe(c)))) continue;
      choisis.push(c);
      if (choisis.length === 3) break;
    }

    return choisis.map(({ items }) => {
      const tout = [...items, ...extras.filter((e) => e.id !== "noix" || regimes.includes("anti-inflammatoire"))];
      const pourquoi: string[] = [];
      if (tag(tout, "fer") && tag(tout, "vitc"))
        pourquoi.push("Fer + vitamine C : la vitamine C aide ton corps à absorber le fer, surtout celui des végétaux. Mange-les au même repas, et garde le thé ou le café pour plus tard.");
      if (tag(tout, "vitd") && (tag(tout, "magnesium") || tag(tout, "calcium")))
        pourquoi.push("Vitamine D + magnésium ou calcium : le magnésium aide à activer la vitamine D, qui aide à son tour à absorber le calcium. Bon pour tes os.");
      if (tag(tout, "omega3")) pourquoi.push("Oméga-3 : ces bonnes graisses font partie d'une alimentation de type méditerranéen, recommandée dans les maladies inflammatoires.");
      const vigilance = tout.filter((i) => avis[i.id]?.v === "o").map((i) => `${i.label} : ${avis[i.id].note}`);
      const principal = items.filter((i) => i.groupe !== "fruit" && i.groupe !== "laitier");
      return {
        titre: principal.map((i) => i.label.split(" (")[0].toLowerCase()).join(", ").replace(/^./, (c) => c.toUpperCase()),
        lignes: tout,
        pourquoi,
        vigilance,
      };
    });
  }

  const ecartes = INGREDIENTS.filter((i) => coches.includes(i.id) && exclu(i));

  return (
    <div className="mt-3">
      <p className="leading-relaxed text-brun/80">Coche ce que tu as sous la main : je te propose un repas équilibré, adapté à ta situation.</p>
      {GROUPES.map((g) => (
        <fieldset key={g.id} className="mt-4">
          <legend className="font-semibold">{g.titre}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {INGREDIENTS.filter((i) => i.groupe === g.id).map((i) => {
              const actif = coches.includes(i.id);
              return (
                <button
                  key={i.id}
                  type="button"
                  aria-pressed={actif}
                  onClick={() => {
                    setMenus(null);
                    setCoches(actif ? coches.filter((c) => c !== i.id) : [...coches, i.id]);
                  }}
                  className={`rounded-full border px-4 py-2 text-sm ${actif ? "border-sauge bg-sauge font-semibold text-white" : "border-sauge/40 bg-white"}`}
                >
                  {i.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <button
        type="button"
        onClick={() => setMenus(composer(coches))}
        disabled={coches.length < 2}
        className="mt-6 block w-full rounded-full bg-sauge px-6 py-4 text-lg font-semibold text-white disabled:opacity-40"
      >
        Composer mon repas
      </button>

      {menus && (
        <div className="mt-6 space-y-4" role="status">
          {ecartes.length > 0 && (
            <p className="rounded-2xl bg-creme px-4 py-3 text-sm leading-relaxed">
              Je n&rsquo;ai pas utilisé : {ecartes.map((i) => `${i.label.toLowerCase()} (${exclu(i)})`).join(", ")}.
            </p>
          )}
          {menus.length === 0 && (
            <p className="rounded-2xl border border-sauge/30 bg-white px-5 py-4 leading-relaxed">
              Il me faut un peu plus d&rsquo;ingrédients compatibles : coche au moins une protéine, un féculent ou un légume.
            </p>
          )}
          {menus.map((m, n) => (
            <article key={n} className="rounded-2xl border border-sauge/30 bg-white px-5 py-5">
              <h3 className="font-titre text-xl font-semibold">{m.titre}</h3>
              <ul className="mt-2 list-inside list-disc leading-relaxed">
                {m.lignes.map((i) => (
                  <li key={i.id}>
                    {i.label} {quantite(i, facteur) && <span className="text-brun/70">: {quantite(i, facteur)}</span>}
                    {(i.groupe === "fruit" || i.groupe === "laitier") && <span className="text-brun/70"> (en dessert)</span>}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm leading-relaxed">
                Fais cuire les légumes à la poêle ou à la vapeur avec un filet d&rsquo;huile, la protéine à la poêle ou au four,
                et sers avec le féculent. Assaisonne avec des herbes et des épices plutôt que beaucoup de sel.
              </p>
              {m.pourquoi.length > 0 && (
                <div className="mt-3 text-sm leading-relaxed">
                  <p className="font-semibold">Pourquoi cette association :</p>
                  {m.pourquoi.map((t) => (
                    <p key={t} className="mt-1">{t}</p>
                  ))}
                </div>
              )}
              {m.vigilance.length > 0 && (
                <div className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-relaxed">
                  <p className="font-semibold">À surveiller :</p>
                  {m.vigilance.map((t) => (
                    <p key={t} className="mt-1">{t}</p>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
