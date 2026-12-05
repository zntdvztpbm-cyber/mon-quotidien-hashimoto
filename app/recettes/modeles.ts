// Modèles de plats pour « Que manger avec ce que j'ai ? ».
// Chaque recette proposée utilise un modèle différent (omelette, curry, salade composée, wok…),
// et chaque modèle n'accepte que les protéines qui lui conviennent (pas de « mijoté d'œufs »).
import { normaliser } from "../compatibilite/avis";
import type { Ingredient, Tag } from "./frigo-donnees";

type Sorte = "oeuf" | "volaille" | "viande" | "poisson" | "crustace" | "legumineuse" | "tofu" | "froid";

export function sorte(p: Ingredient): Sorte {
  const n = normaliser(p.label + " " + p.ref);
  if (/oeuf|œuf/.test(n)) return "oeuf";
  if (/thon|jambon|surimi/.test(n)) return "froid";
  if (/crevette|fruits de mer/.test(n)) return "crustace";
  if (/saumon|sardine|maquereau|truite|poisson|cabillaud|colin|merlu|lieu/.test(n)) return "poisson";
  if (/lentille|pois chiche|haricot|feve/.test(n)) return "legumineuse";
  if (/tofu|seitan/.test(n)) return "tofu";
  if (/poulet|dinde|volaille/.test(n)) return "volaille";
  return "viande";
}

export const court = (s: string) => s.split(" (")[0].split(" ou ")[0].split(",")[0].toLowerCase();
const FEMININ = /^(courgette|carotte|tomate|aubergine|salade|patate|semoule|pomme|betterave|endive|asperge|viande|volaille|dinde|banane|poire|orange|fraise|mozzarella|feta|truite|sardine|courge|citrouille|polenta|lentille|crevette|fève|feve)/;
export function article(mot: string) {
  const m = court(mot);
  if (/^(oeuf|œuf)/.test(m)) return "les " + m;
  if (/s( |$)|x( |$)/.test(m.split(" ")[0] + " ") && !/^(riz|maïs|mais|ananas)/.test(m)) return "les " + m;
  if (/^[aeiouyéèêâîôûœh]/.test(m)) return "l'" + m;
  return (FEMININ.test(m) ? "la " : "le ") + m;
}
// Accorde un participe : « le poulet coupé », « les lentilles rincées », « la dinde coupée ».
function accorde(mot: string, base: string) {
  const m = court(mot);
  const pluriel = /s( |$)|x( |$)/.test(m.split(" ")[0] + " ") && !/^(riz|maïs|mais)/.test(m);
  return base + (FEMININ.test(m) ? "e" : "") + (pluriel ? "s" : "");
}
const de = (mot: string) => (/^[aeiouyéèêâîôûœh]/.test(court(mot)) ? "d'" : "de ") + court(mot);
export const liste = (l: string[]) => (l.length <= 1 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l[l.length - 1]);
const sansTomate = (l: Ingredient[]) => l.filter((x) => !/tomate/.test(normaliser(x.label)));
const Maj = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type Contexte = { p?: Ingredient; f?: Ingredient; legs: Ingredient[]; extras: Ingredient[] };
const a = (x: Contexte, id: string) => x.extras.some((e) => e.id === id);
const tomate = (x: Contexte) => a(x, "concentre") || a(x, "coulis") || x.legs.some((l) => /tomate/.test(normaliser(l.label)));
// Légumes qui ne se cuisent pas (salade, concombre…) : réservés aux salades et crudités.
const cru = (l: Ingredient) => /salade|concombre|radis|avocat/.test(normaliser(l.label));
const crudite = (l: Ingredient) => /salade|concombre|tomate|carotte|mais|maïs|radis|avocat|poivron|betterave/.test(normaliser(l.label));

function feculent(x: Contexte): string | null {
  if (!x.f) return null;
  const n = normaliser(x.f.label);
  if (/pommes? de terre|patate/.test(n)) return `Coupe ${article(x.f.label)} en cubes et fais-les rôtir 25 à 30 minutes au four à 200 °C avec un filet d'huile.`;
  if (/pain/.test(n)) return `Fais griller ${article(x.f.label)} au moment de servir.`;
  if (/polenta/.test(n)) return "Verse la polenta en pluie dans l'eau bouillante salée et remue 5 minutes, jusqu'à ce qu'elle épaississe.";
  return `Fais cuire ${article(x.f.label)} dans une casserole d'eau bouillante${a(x, "bouillon") ? " avec le bouillon" : ""}, en suivant le temps indiqué sur le paquet.`;
}
function aromates(x: Contexte): string | null {
  const l = x.extras.filter((e) => ["oignon", "echalote", "ail"].includes(e.id)).map((e) => article(e.label));
  return l.length ? `Émince ${liste(l)} et fais revenir 2 minutes dans une poêle avec un filet d'huile${a(x, "gingembre") ? " et le gingembre râpé" : ""}.` : null;
}
function finir(x: Contexte): string {
  const s = [a(x, "poivre") && "du poivre", a(x, "herbes") && "les herbes ciselées", (a(x, "citron") || a(x, "citron-vert")) && "un filet de citron", a(x, "paprika") && "une pincée d'épices"].filter(Boolean) as string[];
  return `Au moment de servir, ajoute ${s.length ? liste(s) : "des herbes ou des épices"} : ça relève le goût sans avoir besoin de beaucoup de sel.`;
}
const legumesPoeles = (x: Contexte, minutes = "8 à 10") =>
  x.legs.length ? `Coupe ${liste(x.legs.map((l) => article(l.label)))} en morceaux et fais-les revenir ${minutes} minutes à la poêle avec un filet d'huile d'olive.` : null;

type Modele = {
  id: string;
  sortes: Sorte[] | "aucune";
  possible: (x: Contexte) => boolean;
  titre: (x: Contexte) => string;
  etapes: (x: Contexte) => (string | null)[];
};

export const MODELES: Modele[] = [
  {
    id: "omelette",
    sortes: ["oeuf"],
    possible: (x) => x.legs.length > 0,
    titre: (x) => `Omelette ${liste(x.legs.map((l) => court(l.label)))}`,
    etapes: (x) => [feculent(x), aromates(x), legumesPoeles(x, "6 à 8"), "Bats les œufs en omelette avec une pincée de sel et de poivre, verse-les sur les légumes et laisse cuire 3 à 4 minutes à feu doux. Plie l'omelette en deux.", finir(x)],
  },
  {
    id: "shakshuka",
    sortes: ["oeuf"],
    possible: (x) => tomate(x),
    titre: (x) => `Œufs pochés à la sauce tomate${sansTomate(x.legs).length ? ", " + liste(sansTomate(x.legs).map((l) => court(l.label))) : ""}`,
    etapes: (x) => [
      feculent(x),
      aromates(x),
      legumesPoeles(x, "5"),
      `Ajoute ${a(x, "coulis") ? "la sauce tomate" : a(x, "concentre") ? "le concentré de tomate délayé dans un verre d'eau" : "les tomates coupées en dés"} et laisse mijoter 5 minutes.`,
      "Creuse deux petits puits dans la sauce, casse un œuf dans chacun, couvre et laisse cuire 6 à 8 minutes, jusqu'à ce que le blanc soit pris.",
      finir(x),
    ],
  },
  {
    id: "brouilles",
    sortes: ["oeuf"],
    possible: () => true,
    titre: (x) => `Œufs brouillés${x.legs.length ? ", " + liste(x.legs.map((l) => court(l.label))) + " poêlés" : ""}`,
    etapes: (x) => [feculent(x), aromates(x), legumesPoeles(x), "Bats les œufs, verse-les dans une poêle à feu doux et remue sans arrêt 2 à 3 minutes, jusqu'à ce qu'ils soient crémeux.", finir(x)],
  },
  {
    id: "salade",
    sortes: ["oeuf", "froid", "legumineuse", "volaille", "poisson", "crustace", "tofu"],
    possible: (x) => x.legs.length > 0 && x.legs.every(crudite) && !!x.f && !/pain|polenta/.test(normaliser(x.f.label)),
    titre: (x) => `Salade composée : ${court(x.f!.label)}, ${x.p ? (sorte(x.p) === "oeuf" ? "œufs durs" : court(x.p.label)) + ", " : ""}${liste(x.legs.map((l) => court(l.label)))}`,
    etapes: (x) => [
      feculent(x) && feculent(x)! + " Laisse refroidir.",
      x.p && sorte(x.p) === "oeuf" ? "Plonge les œufs 9 à 10 minutes dans l'eau bouillante, passe-les sous l'eau froide, écale-les et coupe-les en quartiers." : null,
      x.p && ["volaille", "poisson", "crustace", "tofu"].includes(sorte(x.p)) ? `Fais cuire ${article(x.p.label)} à la poêle 6 à 8 minutes, puis coupe en morceaux.` : null,
      x.p && sorte(x.p) === "legumineuse" ? `Rince et égoutte ${article(x.p.label)}.` : null,
      x.p && sorte(x.p) === "froid" ? `Émiette ou coupe ${article(x.p.label)}.` : null,
      `Coupe ${liste(x.legs.map((l) => article(l.label)))} en petits morceaux.`,
      `Mélange le tout avec une vinaigrette : huile d'olive${a(x, "vinaigre") ? ", vinaigre" : ""}${a(x, "moutarde") ? ", moutarde" : ""}${a(x, "citron") || a(x, "citron-vert") ? ", jus de citron" : ""}.`,
      finir(x),
    ],
  },
  {
    id: "curry",
    sortes: ["volaille", "poisson", "crustace", "tofu", "legumineuse"],
    possible: (x) => a(x, "lait-coco") || a(x, "epices-curry"),
    titre: (x) => `Curry ${de(x.p!.label)}, ${liste(x.legs.map((l) => court(l.label)))}`,
    etapes: (x) => [
      feculent(x),
      aromates(x),
      `Ajoute ${article(x.p!.label)} ${sorte(x.p!) === "legumineuse" ? accorde(x.p!.label, "rincé") : accorde(x.p!.label, "coupé") + " en morceaux"} et ${liste(x.legs.map((l) => article(l.label)))}, et fais revenir 5 minutes.`,
      `${a(x, "epices-curry") ? "Saupoudre de curry ou de curcuma, puis verse" : "Verse"} ${a(x, "lait-coco") ? "le lait de coco" : "un verre d'eau"} et laisse mijoter 10 minutes à feu doux.`,
      finir(x),
      x.f ? `Sers avec ${article(x.f.label)}.` : null,
    ],
  },
  {
    id: "wok",
    sortes: ["volaille", "viande", "crustace", "tofu"],
    possible: (x) => a(x, "soja") || a(x, "gingembre"),
    titre: (x) => `Wok ${de(x.p!.label)}, ${liste(x.legs.map((l) => court(l.label)))}`,
    etapes: (x) => [
      feculent(x),
      `Coupe ${article(x.p!.label)} en fines lamelles et ${liste(x.legs.map((l) => article(l.label)))} en bâtonnets.`,
      `Saisis ${article(x.p!.label)} 3 à 4 minutes à feu vif dans un filet d'huile${a(x, "gingembre") ? " avec le gingembre râpé" : ""}, puis réserve.`,
      "Fais sauter les légumes 4 à 5 minutes à feu vif : ils doivent rester croquants.",
      `Remets ${article(x.p!.label)}${a(x, "soja") ? ", ajoute un trait de sauce soja" : ""} et mélange 1 minute.`,
      x.f ? `Sers avec ${article(x.f.label)}.` : null,
    ],
  },
  {
    id: "papillote",
    sortes: ["poisson"],
    possible: (x) => x.legs.length > 0,
    titre: (x) => `Papillote ${de(x.p!.label)}, ${liste(x.legs.map((l) => court(l.label)))}`,
    etapes: (x) => [
      "Préchauffe le four à 180 °C.",
      feculent(x),
      `Coupe ${liste(x.legs.map((l) => article(l.label)))} en fines rondelles et dépose-les sur une feuille de papier cuisson.`,
      `Pose ${article(x.p!.label)} par-dessus, avec un filet d'huile d'olive${a(x, "citron") || a(x, "citron-vert") ? " et une rondelle de citron" : ""}${a(x, "herbes") ? " et les herbes" : ""}. Ferme la papillote.`,
      "Fais cuire 15 à 20 minutes au four.",
      finir(x),
    ],
  },
  {
    id: "mijote",
    sortes: ["viande", "volaille", "legumineuse", "poisson"],
    possible: (x) => tomate(x),
    titre: (x) => {
      const s = sorte(x.p!);
      const accord = s === "legumineuse" ? (/lentille/.test(normaliser(x.p!.label)) ? "mijotées" : "mijotés") : "mijoté";
      return s === "poisson"
        ? `${Maj(court(x.p!.label))} à la sauce tomate${sansTomate(x.legs).length ? ", " + liste(sansTomate(x.legs).map((l) => court(l.label))) : ""}`
        : `${Maj(court(x.p!.label))} ${accord} à la tomate${sansTomate(x.legs).length ? ", " + liste(sansTomate(x.legs).map((l) => court(l.label))) : ""}`;
    },
    etapes: (x) => [
      feculent(x),
      aromates(x),
      sorte(x.p!) === "legumineuse" ? null : `Fais dorer ${article(x.p!.label)} ${sorte(x.p!) === "poisson" ? "1 minute de chaque côté" : accorde(x.p!.label, "coupé") + " en morceaux, 5 minutes"}.`,
      x.legs.length ? `Ajoute ${liste(x.legs.map((l) => article(l.label)))}, coupés en dés.` : null,
      `Ajoute ${a(x, "coulis") ? "la sauce tomate" : a(x, "concentre") ? "le concentré de tomate délayé dans un verre d'eau" : "les tomates coupées en dés"}${sorte(x.p!) === "legumineuse" ? ` et ${article(x.p!.label)} ${accorde(x.p!.label, "rincé")}` : ""}, couvre et laisse mijoter ${sorte(x.p!) === "poisson" ? "8" : "15"} minutes à feu doux.`,
      finir(x),
      x.f ? `Sers avec ${article(x.f.label)}.` : null,
    ],
  },
  {
    id: "poelee",
    sortes: ["volaille", "viande", "poisson", "crustace", "tofu", "legumineuse", "froid"],
    possible: () => true,
    titre: (x) =>
      sorte(x.p!) === "froid"
        ? `${x.f ? Maj(court(x.f.label)) : "Poêlée de légumes"} au ${court(x.p!.label).replace(/ en boîte$/, "")}${x.legs.length ? ", " + liste(x.legs.map((l) => court(l.label))) : ""}`
        : `Poêlée ${de(x.p!.label)}, ${liste(x.legs.map((l) => court(l.label)))}`,
    etapes: (x) => [
      feculent(x),
      aromates(x),
      legumesPoeles(x),
      sorte(x.p!) === "legumineuse"
        ? `Ajoute ${article(x.p!.label)} ${accorde(x.p!.label, "rincé")} et réchauffe 3 minutes.`
        : sorte(x.p!) === "froid"
          ? `Ajoute ${article(x.p!.label)} ${accorde(x.p!.label, "émietté")} ou en dés en fin de cuisson.`
          : sorte(x.p!) === "poisson" || sorte(x.p!) === "crustace"
            ? `Fais cuire ${article(x.p!.label)} à la poêle 3 à 4 minutes de chaque côté.`
            : `Fais cuire ${article(x.p!.label)} à la poêle 6 à 8 minutes, jusqu'à ce que le cœur soit bien cuit.`,
      a(x, "creme") ? "Ajoute la crème en fin de cuisson et mélange." : null,
      finir(x),
    ],
  },
  {
    id: "legumes",
    sortes: "aucune",
    possible: (x) => x.legs.length > 0 && !x.legs.every(cru),
    titre: (x) => `Poêlée de légumes${x.f ? " et " + court(x.f.label) : ""} : ${liste(x.legs.map((l) => court(l.label)))}`,
    etapes: (x) => [feculent(x), aromates(x), legumesPoeles(x), finir(x)],
  },
];

export type RecetteCreee = { titre: string; items: Ingredient[]; etapes: string[] };

// Construit jusqu'à 4 recettes, chacune avec un modèle de plat différent.
export function creerRecettes(ok: Ingredient[], max = 4): RecetteCreee[] {
  const du = (g: string) => ok.filter((i) => i.groupe === g);
  const proteines = du("proteine");
  const feculents = du("feculent");
  const legumes = du("legume");
  const desserts = [...du("fruit"), ...du("laitier")];
  const extras = du("extra");
  const tag = (l: Ingredient[], t: Tag) => l.some((i) => i.tags.includes(t));
  if (proteines.length + feculents.length + legumes.length < 2) return [];

  const proteinesUtilisees = new Map<string, number>();
  const res: RecetteCreee[] = [];
  let n = 0;

  for (const m of MODELES) {
    if (res.length >= max) break;
    const candidates = m.sortes === "aucune" ? (proteines.length ? [] : [undefined]) : proteines.filter((p) => (m.sortes as Sorte[]).includes(sorte(p)));
    if (!candidates.length) continue;
    // Protéine la moins utilisée jusqu'ici, pour varier.
    const p = candidates.slice().sort((x, y) => (proteinesUtilisees.get(x?.id ?? "") ?? 0) - (proteinesUtilisees.get(y?.id ?? "") ?? 0))[0];
    // Légumes : pour une salade, d'abord ceux qui se mangent crus ; sinon, on fait tourner la liste.
    const tourne = legumes.length ? [...legumes.slice(n % legumes.length), ...legumes.slice(0, n % legumes.length)] : [];
    const choixLegs = (m.id === "salade" ? tourne.filter(crudite) : tourne.filter((l) => !cru(l))).slice(0, 2);
    if (m.id !== "salade" && m.id !== "legumes" && choixLegs.length === 0 && legumes.length > 0 && !["brouilles"].includes(m.id)) continue;
    const f = feculents.length ? feculents[n % feculents.length] : undefined;
    const x: Contexte = { p, f, legs: choixLegs, extras };
    if (!m.possible(x)) continue;
    if ((m.id === "omelette" || m.id === "brouilles") && res.some((r) => r.titre.startsWith("Omelette") || r.titre.startsWith("Œufs brouillés"))) continue;
    const d = desserts.length ? desserts[n % desserts.length] : undefined;
    const items = [p, f, ...choixLegs, d].filter(Boolean) as Ingredient[];
    const etapes = m.etapes(x).filter(Boolean) as string[];
    if (d) etapes.push(`En dessert : ${court(d.label)}.`);
    res.push({ titre: m.titre(x), items: [...items, ...extras], etapes });
    if (p) proteinesUtilisees.set(p.id, (proteinesUtilisees.get(p.id) ?? 0) + 1);
    n++;
  }
  void tag;
  return res;
}
