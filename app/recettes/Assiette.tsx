// Illustration de la recette : une assiette vue de dessus, moitié légumes, un quart protéine, un quart féculent
// (le modèle de l'assiette équilibrée), avec la couleur de chaque ingrédient, et le dessert à côté.
import { normaliser } from "../compatibilite/avis";
import type { Ingredient } from "./frigo-donnees";

const COULEURS: [RegExp, string][] = [
  [/courgette|concombre/, "#7fa65a"],
  [/saumon|truite/, "#f08a6b"], [/poulet|dinde|volaille|porc|veau/, "#e9c49a"], [/boeuf|viande rouge|steak|agneau/, "#9b4a3c"],
  [/poisson|cabillaud|colin|crevette|thon/, "#f1e4d3"], [/oeuf|œuf/, "#f6d45a"], [/tofu/, "#f3ead2"], [/jambon/, "#f2a7a7"],
  [/lentille/, "#c9783f"], [/pois chiche/, "#e3c07c"], [/haricot rouge/, "#8e2f2f"],
  [/riz|semoule|pates|pain/, "#f7efd9"], [/quinoa/, "#e8dcb5"], [/sarrasin/, "#a77b56"], [/patate douce|potiron|courge/, "#e58b3a"], [/pomme de terre|pommes de terre/, "#ecd38c"],
  [/courgette|concombre/, "#7fa65a"], [/epinard|salade|haricots verts|brocoli|poireau/, "#4f8a3c"], [/carotte/, "#ef8a2c"],
  [/tomate|poivron rouge/, "#d9432f"], [/poivron/, "#5e9a3a"], [/aubergine/, "#5b3a6b"], [/champignon/, "#b79c7f"], [/chou-fleur|chou fleur/, "#efe9d8"],
  [/fraise/, "#d93b4a"], [/kiwi/, "#8bb43c"], [/orange|clementine|mandarine/, "#f39a2b"], [/banane/, "#f5d64e"], [/pomme|poire/, "#b8cf5a"],
  [/yaourt|fromage blanc/, "#fbfaf5"], [/comte|emmental|mozzarella/, "#f4dc8a"],
];

function couleur(i?: Ingredient) {
  if (!i) return "#e9e3d6";
  const n = normaliser(i.label);
  return COULEURS.find(([re]) => re.test(n))?.[1] ?? "#cdbf9f";
}

// Petits points pour donner de la matière à chaque portion.
function points(cx: number, cy: number, r: number, depart: number, angle: number, coul: string, graine: number) {
  const out = [];
  for (let k = 0; k < 9; k++) {
    const t = depart + angle * ((k * 37 + graine * 11) % 100) / 100;
    const d = r * (0.3 + (((k * 53 + graine * 7) % 60) / 100));
    out.push(<circle key={k} cx={cx + d * Math.cos(t)} cy={cy + d * Math.sin(t)} r={r * 0.07} fill={coul} opacity="0.55" />);
  }
  return out;
}

function secteur(cx: number, cy: number, r: number, a0: number, a1: number) {
  const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
  const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
  return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1},${y1} Z`;
}

export default function Assiette({ items, grande = false }: { items: Ingredient[]; grande?: boolean }) {
  const p = items.find((i) => i.groupe === "proteine");
  const f = items.find((i) => i.groupe === "feculent");
  const legs = items.filter((i) => i.groupe === "legume");
  const dessert = items.find((i) => i.groupe === "fruit" || i.groupe === "laitier");
  const herbes = items.some((i) => ["herbes", "persil"].includes(i.id));
  const cx = 50, cy = 50, r = 34;
  const P = Math.PI;
  const parts: { a0: number; a1: number; i?: Ingredient }[] = [];
  if (legs.length >= 2) parts.push({ a0: P / 2, a1: P, i: legs[0] }, { a0: P, a1: (3 * P) / 2, i: legs[1] });
  else parts.push({ a0: P / 2, a1: (3 * P) / 2, i: legs[0] });
  parts.push({ a0: (3 * P) / 2, a1: 2 * P, i: p ?? f }, { a0: 0, a1: P / 2, i: f ?? p });

  return (
    <svg viewBox="0 0 120 100" className={`block w-full ${grande ? "max-h-56" : ""}`} role="img" aria-label="Illustration de l'assiette">
      <rect width="120" height="100" rx="10" fill="#efe6d6" />
      <circle cx={cx + 1.5} cy={cy + 2} r="44" fill="#d9cdb6" />
      <circle cx={cx} cy={cy} r="44" fill="#ffffff" />
      <circle cx={cx} cy={cy} r="37" fill="#f8f5ee" />
      {parts.map((s, k) => (
        <g key={k}>
          <path d={secteur(cx, cy, r, s.a0, s.a1)} fill={couleur(s.i)} stroke="#f8f5ee" strokeWidth="1.5" />
          {points(cx, cy, r, s.a0 + 0.12, s.a1 - s.a0 - 0.24, "#ffffff", k)}
        </g>
      ))}
      {herbes && [0, 1, 2, 3, 4].map((k) => <circle key={k} cx={30 + k * 9} cy={30 + ((k * 13) % 30)} r="1.6" fill="#3f7a35" />)}
      {dessert && (
        <g>
          <circle cx="105" cy="80" r="11" fill="#ffffff" />
          <circle cx="105" cy="80" r="8" fill={couleur(dessert)} stroke="#e9e3d6" />
        </g>
      )}
    </svg>
  );
}
