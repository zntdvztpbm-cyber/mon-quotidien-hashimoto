"use client";
// « Que manger avec ce que j'ai ? » : la personne écrit ce qu'elle a dans son frigo et ses placards,
// l'appli reconnaît les aliments et crée une recette (une protéine, un féculent, des légumes, un dessert),
// en écartant ce qui est déconseillé pour ses maladies et ses régimes.
import { useMemo, useState } from "react";
import { aliments, normaliser, type SituationId, type Verdict } from "../compatibilite/avis";
import { trouver } from "../compatibilite/approx";
import { AROMATES, INGREDIENTS, SYNONYMES, type Groupe, type Ingredient, type Tag } from "./frigo-donnees";
import { creerRecettes, court } from "./modeles";

const TOUS = [...INGREDIENTS, ...AROMATES];

// Nettoie ce que la personne tape : « 2 filets de poulet bio » → « poulet ».
function nettoyer(m: string) {
  return normaliser(m)
    .replace(/['’]/g, " ")
    .replace(/^\d+\s*(g|kg|ml|cl|l)?\s*/, "")
    .replace(/^(un|une|des|du|de la|de l|quelques)\s+/, "")
    .replace(/^(filets?|blancs?|escalopes?|cuisses?|paves?|dos|tranches?|morceaux?|boites?|pots?|sachets?|briques?|gousses?|bottes?|brins?)\s+(de|d)\s+/, "")
    .replace(/\s+(frais|fraiche|fraiches|surgele|surgeles|surgelee|surgelees|bio|nature|entier|entiere|en boite|en conserve)$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const NOMS: Record<string, string> = {
  coeliaque: "maladie cœliaque", sii: "intestin irritable", hashimoto: "Hashimoto", basedow: "Basedow", lupus: "lupus",
  polyarthrite: "polyarthrite", diabete1: "diabète de type 1", diabete2: "diabète de type 2", sopk: "SOPK",
  crohn: "Crohn", rectocolite: "rectocolite", cancer: "cancer",
};

const GROUPE_DE: Record<string, Groupe> = {
  "Viandes, poissons, œufs": "proteine",
  "Légumineuses et soja": "proteine",
  "Céréales et féculents": "feculent",
  Légumes: "legume",
  Fruits: "fruit",
  "Laitages et alternatives": "laitier",
  "Noix et graines": "extra",
  "Sauces et condiments": "extra",
};
const PORTION: Record<Groupe, number> = { proteine: 120, feculent: 150, legume: 150, fruit: 150, laitier: 100, extra: 10 };

// Transforme un aliment de la liste du vérificateur en ingrédient de recette.
function versIngredient(nom: string): Ingredient | null {
  const connu = TOUS.find((i) => i.ref === nom);
  if (connu) return connu;
  const a = aliments.find((x) => x.nom === nom);
  const groupe = a ? (GROUPE_DE[a.categorie] ?? (/thon|sardine|maquereau|jambon|dinde|poulet/i.test(nom) ? "proteine" : undefined)) : undefined;
  if (!a || !groupe) return null;
  const n = normaliser(nom);
  const tags: Tag[] = [];
  if (a.categorie === "Viandes, poissons, œufs") tags.push(/poisson|surimi|crevette/.test(n) ? "poisson" : /oeuf|œuf/.test(n) ? "oeuf" : "viande");
  if (groupe === "laitier" && !/lait d|lait de|soja|amande|avoine|riz/.test(n)) {
    tags.push("laitier");
    if (!/comte|parmesan|emmental|gruyere|cantal|beurre|sans lactose/.test(n)) tags.push("lactose");
  }
  if (/lentille|pois chiche|haricot|epinard|tofu|feve/.test(n)) tags.push("fer");
  if (/poivron|kiwi|orange|citron|fraise|brocoli|tomate|chou|clementine|pamplemousse/.test(n)) tags.push("vitc");
  return { id: "a-" + n, label: nom, ref: nom, groupe, grammes: PORTION[groupe], tags };
}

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
  const [saisie, setSaisie] = useState("");
  const [choisis, setChoisis] = useState<Ingredient[]>([]);
  const [inconnus, setInconnus] = useState<string[]>([]);
  const [idee, setIdee] = useState<number | null>(null);

  function ajouter() {
    const morceaux = saisie.split(/[,;\n]| et /).map((m) => m.trim()).filter(Boolean);
    const nouveaux: Ingredient[] = [];
    const pasTrouves: string[] = [];
    for (const m of morceaux) {
      const q = nettoyer(m);
      const viaSynonyme = SYNONYMES[q] ?? SYNONYMES[q.replace(/s$/, "")];
      if (viaSynonyme) {
        const base = TOUS.find((i) => i.id === viaSynonyme)!;
        // Garde le mot tapé (« saumon » plutôt que « saumon, sardines ou maquereau »).
        const garde = ["proteine", "legume", "fruit"].includes(base.groupe) && / ou |,/.test(base.label);
        const tape = m.trim().toLowerCase()
          .replace(/^\d+\s*(g|kg|ml|cl|l)?\s*/, "")
          .replace(/^(filets?|blancs?|escalopes?|cuisses?|pavés?|paves?|dos|tranches?|morceaux?|boîtes?|boites?)\s+(de |d['’])/, "")
          .replace(/\s+(frais|fraîche|fraîches|surgelés?|surgelées?|bio|nature)$/, "")
          .trim();
        const ing = garde ? { ...base, label: tape.charAt(0).toUpperCase() + tape.slice(1) } : base;
        if (!choisis.some((c) => c.id === ing.id) && !nouveaux.some((c) => c.id === ing.id)) nouveaux.push(ing);
        continue;
      }
      const exact =
        aliments.find((a) => normaliser(a.nom) === q || (a.mots ?? []).some((x) => normaliser(x) === q)) ??
        aliments.find((a) => normaliser(a.nom).includes(q) || (a.mots ?? []).some((x) => normaliser(x).includes(q)));
      const a = exact ?? trouver(aliments, q)[0];
      const ing = a ? versIngredient(a.nom) : null;
      if (!ing) pasTrouves.push(m);
      else if (!choisis.some((c) => c.id === ing.id) && !nouveaux.some((c) => c.id === ing.id)) nouveaux.push(ing);
    }
    setChoisis([...choisis, ...nouveaux]);
    setInconnus(pasTrouves);
    setSaisie("");
    setIdee(null);
  }

  // Avis le plus strict parmi les maladies de la personne, et régimes appliqués.
  function avisDe(i: Ingredient): { v: Verdict; note: string; raison: string } {
    const a = aliments.find((x) => x.nom === i.ref);
    const ordre = { v: 0, o: 1, r: 2 };
    let pire = { v: "v" as Verdict, note: "", raison: "" };
    if (!a) return pire;
    for (const s of situations) {
      const [v, note] = a[s];
      if (ordre[v] > ordre[pire.v]) pire = { v, note, raison: NOMS[s] ?? s };
    }
    if (regimes.includes("sans-gluten") && a.coeliaque[0] === "r") pire = { v: "r", note: a.coeliaque[1], raison: "sans gluten" };
    if (regimes.includes("sans-fodmap") && a.sii[0] === "r") pire = { v: "r", note: a.sii[1], raison: "sans FODMAP" };
    if (regimes.includes("vegan") && i.tags.some((t) => ["viande", "poisson", "oeuf", "laitier"].includes(t))) pire = { v: "r", note: "", raison: "vegan" };
    if (regimes.includes("vegetarien") && i.tags.some((t) => ["viande", "poisson"].includes(t))) pire = { v: "r", note: "", raison: "végétarien" };
    if (regimes.includes("sans-lactose") && i.tags.includes("lactose")) pire = { v: "r", note: "", raison: "sans lactose" };
    return pire;
  }

  const recettes = useMemo(() => {
    const ok = choisis.filter((i) => avisDe(i).v !== "r");
    const a = (l: Ingredient[], t: Tag) => l.some((i) => i.tags.includes(t));
    return creerRecettes(ok).map((r) => {
      const pourquoi: string[] = [];
      if (a(r.items, "fer") && a(r.items, "vitc")) pourquoi.push("Fer + vitamine C : la vitamine C aide ton corps à absorber le fer, surtout celui des végétaux. Mange-les au même repas, et garde le thé ou le café pour plus tard.");
      if (a(r.items, "vitd") && (a(r.items, "magnesium") || a(r.items, "calcium"))) pourquoi.push("Vitamine D + magnésium ou calcium : le magnésium aide à activer la vitamine D, qui aide à son tour à absorber le calcium. Bon pour tes os.");
      if (a(r.items, "omega3")) pourquoi.push("Oméga-3 : ces bonnes graisses font partie d'une alimentation de type méditerranéen, recommandée dans les maladies inflammatoires.");
      return {
        titre: r.titre,
        lignes: r.items,
        etapes: r.etapes,
        pourquoi,
        vigilance: r.items.filter((i) => avisDe(i).v === "o" && avisDe(i).note).map((i) => `${i.label} : ${avisDe(i).note}`),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choisis, situations, regimes]);

  const ecartes = choisis.filter((i) => avisDe(i).v === "r");
  const r = idee !== null ? recettes[idee] : null;

  return (
    <div className="mt-3">
      <label htmlFor="frigo" className="block font-semibold">
        Qu&rsquo;as-tu dans ton frigo et tes placards ?
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="frigo"
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              ajouter();
            }
          }}
          placeholder="Ex. : filet de poulet, riz, courgettes, citron"
          className="min-w-0 flex-1 rounded-2xl border border-sauge/40 bg-white px-4 py-3 text-lg"
        />
        <button type="button" onClick={ajouter} disabled={!saisie.trim()} className="rounded-2xl bg-sauge px-4 py-3 font-semibold text-white disabled:opacity-40">
          Ajouter
        </button>
      </div>
      <p className="mt-1 text-sm text-brun/70">Sépare les aliments par des virgules, ou ajoute-les un par un.</p>

      {inconnus.length > 0 && <p className="mt-2 text-sm text-brun/80">Je ne connais pas encore : {inconnus.join(", ")}.</p>}

      {choisis.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Tes ingrédients">
          {choisis.map((i) => (
            <li key={i.id}>
              <button
                type="button"
                onClick={() => {
                  setChoisis(choisis.filter((c) => c.id !== i.id));
                  setIdee(null);
                }}
                aria-label={`Retirer ${i.label}`}
                className={`rounded-full border px-3 py-1.5 text-sm ${avisDe(i).v === "r" ? "border-brun/20 text-brun/50 line-through" : "border-sauge bg-sauge/10"}`}
              >
                {i.label} ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      {ecartes.length > 0 && (
        <p className="mt-3 rounded-2xl bg-creme px-4 py-3 text-sm leading-relaxed">
          Je n&rsquo;utilise pas : {ecartes.map((i) => `${court(i.label)} (${avisDe(i).raison})`).join(", ")}.
        </p>
      )}

      {choisis.length >= 2 && recettes.length === 0 && (
        <p className="mt-4 rounded-2xl border border-sauge/30 bg-white px-5 py-4 leading-relaxed">
          Il me faut un peu plus d&rsquo;ingrédients compatibles : ajoute au moins une protéine, un féculent ou un légume.
        </p>
      )}

      {recettes.length > 0 && (
        <div className="mt-5" role="status">
          <p className="font-semibold">Mes recettes avec ces ingrédients :</p>
          <ul className="mt-2 grid grid-cols-2 gap-3">
            {recettes.map((x, n) => (
              <li key={x.titre}>
                <button
                  type="button"
                  onClick={() => setIdee(idee === n ? null : n)}
                  aria-pressed={idee === n}
                  className={`block h-full w-full rounded-2xl border bg-white p-3 text-left ${idee === n ? "border-sauge ring-2 ring-sauge" : "border-sauge/30"}`}
                >
                  <span className="block px-1 text-xs font-semibold uppercase tracking-wide text-sauge">Recette {n + 1}</span>
                  <span className="block px-1 pb-1 text-sm leading-snug">{x.titre}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {r && (
        <article className="mt-5 rounded-2xl border border-sauge/30 bg-white px-5 py-5">
          <h3 className="font-titre text-xl font-semibold">{r.titre}</h3>
          <h4 className="mt-3 font-semibold">Ingrédients</h4>
          <ul className="mt-1 list-inside list-disc leading-relaxed">
            {r.lignes.map((i) => (
              <li key={i.id}>
                {i.label}
                {quantite(i, facteur) && <span className="text-brun/70"> : {quantite(i, facteur)}</span>}
              </li>
            ))}
          </ul>
          <h4 className="mt-4 font-semibold">Préparation</h4>
          <ol className="mt-1 list-inside list-decimal space-y-1 leading-relaxed">
            {r.etapes.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ol>
          {r.pourquoi.length > 0 && (
            <div className="mt-4 text-sm leading-relaxed">
              <p className="font-semibold">Pourquoi cette association :</p>
              {r.pourquoi.map((t) => (
                <p key={t} className="mt-1">
                  {t}
                </p>
              ))}
            </div>
          )}
          {r.vigilance.length > 0 && (
            <div className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-relaxed">
              <p className="font-semibold">À surveiller :</p>
              {r.vigilance.map((t) => (
                <p key={t} className="mt-1">
                  {t}
                </p>
              ))}
            </div>
          )}
        </article>
      )}
    </div>
  );
}
