"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { membreConnecte } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import { bloques, idValide, moiAbonne } from "@/lib/membres";

async function moi() {
  const { email } = await membreConnecte();
  const m = await moiAbonne(email);
  if (!m) redirect("/plan");
  return m;
}

// Peut-on écrire à cette personne ? Elle doit avoir l'accès complet, ne pas être bloquée,
// et être visible sur la Map (ou vous avoir déjà écrit).
async function peutEcrire(de: string, a: string) {
  if (!idValide(a) || a === de) return false;
  const admin = clientAdmin();
  const { data } = await admin.from("abonnes").select("statut, visible").eq("membre_id", a).maybeSingle();
  if (data?.statut !== "actif") return false;
  if ((await bloques(de)).has(a)) return false;
  if (data.visible) return true;
  const { count } = await admin.from("messages").select("id", { count: "exact", head: true }).eq("de", a).eq("a", de);
  return (count ?? 0) > 0;
}

export async function envoyerMessage(_: unknown, f: FormData): Promise<{ ok: boolean; message: string }> {
  const m = await moi();
  const a = String(f.get("a") ?? "");
  const texte = String(f.get("texte") ?? "").replace(/\r/g, "").trim().slice(0, 1000);
  if (!texte) return { ok: false, message: "" };
  if (!(await peutEcrire(m.id, a))) return { ok: false, message: "Tu ne peux pas écrire à ce membre." };
  const admin = clientAdmin();
  // Au plus 30 messages par tranche de 10 minutes, pour éviter les envois en masse.
  const depuis = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count } = await admin.from("messages").select("id", { count: "exact", head: true }).eq("de", m.id).gte("cree_le", depuis);
  if ((count ?? 0) >= 30) return { ok: false, message: "Beaucoup de messages en peu de temps : patiente quelques minutes." };
  const { error } = await admin.from("messages").insert({ de: m.id, a, texte });
  if (error) {
    console.error("messages", error.message);
    return { ok: false, message: "Le message n’est pas parti. Réessaie dans un instant." };
  }
  revalidatePath("/messages", "layout");
  return { ok: true, message: "" };
}

export async function bloquer(f: FormData) {
  const m = await moi();
  const a = String(f.get("a") ?? "");
  if (!idValide(a) || a === m.id) redirect("/messages");
  await clientAdmin().from("blocages").upsert({ bloqueur: m.id, bloque: a }, { onConflict: "bloqueur,bloque" });
  revalidatePath("/messages", "layout");
  redirect("/messages?bloque=1");
}

export async function signaler(f: FormData) {
  const m = await moi();
  const a = String(f.get("a") ?? "");
  const raison = String(f.get("raison") ?? "").trim().slice(0, 500);
  if (!idValide(a) || a === m.id) redirect("/messages");
  const admin = clientAdmin();
  await admin.from("signalements").insert({ de: m.id, contre: a, raison: raison || null });
  // Signaler bloque aussi la personne.
  await admin.from("blocages").upsert({ bloqueur: m.id, bloque: a }, { onConflict: "bloqueur,bloque" });
  revalidatePath("/messages", "layout");
  redirect("/messages?signale=1");
}

// Messages reçus de cette personne marqués comme lus, seulement quand la conversation est vraiment ouverte
// (jamais pendant le préchargement des pages, qui marquait aussi les autres conversations comme lues).
export async function marquerLu(de: string) {
  const m = await moi();
  if (!idValide(de)) return;
  await clientAdmin().from("messages").update({ lu: true }).eq("de", de).eq("a", m.id).eq("lu", false);
  revalidatePath("/messages");
  revalidatePath("/map");
}
