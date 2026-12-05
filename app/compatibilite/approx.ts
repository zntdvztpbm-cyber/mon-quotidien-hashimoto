// Recherche tolérante aux fautes de frappe (ex. « cvfe » → Café).
const vides = new Set(["a", "au", "aux", "de", "du", "des", "d", "l", "la", "le", "les", "un", "une", "et", "en"]);

function mots(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/œ/g, "oe")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((m) => m && !vides.has(m))
    .map((m) => (m.length > 3 ? m.replace(/[sx]$/, "") : m));
}

function distance(a: string, b: string): number {
  const d: number[][] = [];
  for (let i = 0; i <= a.length; i++) d[i] = [i];
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

function proche(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length >= 3 && b.startsWith(a)) return 0.9;
  return 1 - distance(a, b) / Math.max(a.length, b.length);
}

export function trouver<T extends { nom: string; mots?: string[] }>(liste: T[], requete: string): T[] {
  const q = mots(requete);
  if (q.length === 0) return [];
  const notes: { a: T; note: number }[] = [];
  for (const a of liste) {
    const w = mots([a.nom, ...(a.mots ?? [])].join(" "));
    let somme = 0;
    let ok = true;
    for (const m of q) {
      let best = 0;
      for (const x of w) best = Math.max(best, proche(m, x));
      if (best < (m.length <= 4 ? 0.74 : 0.64)) {
        ok = false;
        break;
      }
      somme += best;
    }
    if (ok) notes.push({ a, note: somme / q.length - mots(a.nom).length * 0.005 });
  }
  notes.sort((x, y) => y.note - x.note);
  return notes.filter((n) => n.note >= notes[0].note - 0.15).map((n) => n.a);
}
