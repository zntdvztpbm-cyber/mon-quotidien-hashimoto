import { clientAdmin } from "@/lib/supabase";
import { maladiesChoix, regimes } from "@/app/app/donnees";

// Fiche publique d'un membre : jamais l'e-mail, le prénom ni l'âge.
export type FicheMembre = { id: string; pseudo: string; photo: string | null; ville: string | null; maladies: string[]; regimes: string[] };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const idValide = (id: string) => UUID.test(id);

const nomMaladie = (id: string) => maladiesChoix.find((m) => m.id === id)?.label ?? null;
const nomRegime = (id: string) => regimes.find((r) => r.id === id)?.label ?? null;

type Ligne = { membre_id: string; pseudo: string | null; photo: string | null; ville: string | null; pathologies: string[] | null; regimes: string[] | null; montrer_maladies: boolean | null; montrer_regimes: boolean | null };
export const CHAMPS_FICHE = "membre_id, pseudo, photo, ville, pathologies, regimes, montrer_maladies, montrer_regimes";

export function fiche(l: Ligne): FicheMembre {
  return {
    id: l.membre_id,
    pseudo: l.pseudo?.trim() || "Membre",
    photo: l.photo ?? null,
    ville: l.ville ?? null,
    maladies: l.montrer_maladies ? (l.pathologies ?? []).map(nomMaladie).filter((x): x is string => !!x) : [],
    regimes: l.montrer_regimes ? (l.regimes ?? []).filter((r) => r !== "aucun").map(nomRegime).filter((x): x is string => !!x) : [],
  };
}

// Le membre connecté (identifiant public), seulement s'il a l'accès complet.
export async function moiAbonne(email: string | null) {
  if (!email) return null;
  const { data } = await clientAdmin().from("abonnes").select("membre_id, statut, visible").eq("email", email).maybeSingle();
  if (data?.statut !== "actif" || !data.membre_id) return null;
  return { id: data.membre_id as string, visible: !!data.visible };
}

// Membres bloqués dans un sens ou dans l'autre : ils ne se voient plus et ne peuvent plus s'écrire.
export async function bloques(id: string): Promise<Set<string>> {
  const { data } = await clientAdmin().from("blocages").select("bloqueur, bloque").or(`bloqueur.eq.${id},bloque.eq.${id}`);
  return new Set((data ?? []).map((b) => (b.bloqueur === id ? b.bloque : b.bloqueur) as string));
}

export async function nonLus(email: string | null): Promise<number> {
  const moi = await moiAbonne(email);
  if (!moi) return 0;
  const { count } = await clientAdmin().from("messages").select("id", { count: "exact", head: true }).eq("a", moi.id).eq("lu", false);
  return count ?? 0;
}
