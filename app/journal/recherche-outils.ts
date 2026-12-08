// Outils partagés par la recherche du journal (serveur et téléphone).

export const sansAccents = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const MOTS_VIDES = new Set(["de", "d", "du", "des", "le", "la", "les", "l", "au", "aux", "et", "a", "en", "un", "une", "mon", "ma", "mes", "j", "ai", "avec", "pendant", "pour", "sur"]);

// « ballonnement » doit trouver « ballonnée » : on garde le début du mot (6 lettres).
export function racines(q: string) {
  return sansAccents(q)
    .split(/[^a-z0-9]+/)
    .filter((m) => m.length >= 2 && !MOTS_VIDES.has(m))
    .map((m) => (m.length > 6 ? m.slice(0, 6) : m));
}

// Mots qui renvoient à « Mon cycle » plutôt qu'au journal.
export const estMotCycle = (r: string) => r.startsWith("regle") || r.startsWith("menstr") || r === "flux";

export function correspond(texte: string, rac: string[]) {
  const mots = sansAccents(texte).split(/[^a-z0-9]+/);
  return rac.every((r) => mots.some((m) => m.startsWith(r)));
}

export type Resultat = { jour: string; rubrique: string; texte: string };
