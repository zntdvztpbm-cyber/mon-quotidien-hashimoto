"use server";

import { revalidatePath } from "next/cache";
import { clientAdmin } from "@/lib/supabase";
import { membreConnecte } from "@/lib/acces";

// Photo de profil : visible par les autres membres (avis, et plus tard sur la carte).
export async function envoyerPhotoProfil(f: FormData): Promise<{ ok: boolean; message: string; url?: string }> {
  const { email } = await membreConnecte();
  const photo = f.get("photo");
  if (!(photo instanceof File) || photo.type !== "image/jpeg" || photo.size > 600_000) return { ok: false, message: "La photo n'a pas pu être lue. Essaie avec une autre." };
  const admin = clientAdmin();
  const chemin = `${crypto.randomUUID()}.jpg`;
  const { error } = await admin.storage.from("profils").upload(chemin, Buffer.from(await photo.arrayBuffer()), { contentType: "image/jpeg" });
  if (error) return { ok: false, message: "La photo n'a pas pu être envoyée. Réessaie dans un instant." };
  const url = admin.storage.from("profils").getPublicUrl(chemin).data.publicUrl;
  const { data: avant } = await admin.from("abonnes").select("photo").eq("email", email).maybeSingle();
  await admin.from("abonnes").update({ photo: url }).eq("email", email);
  const ancien = (avant?.photo as string | null)?.split("/profils/")[1];
  if (ancien) await admin.storage.from("profils").remove([ancien]);
  revalidatePath("/", "layout");
  return { ok: true, message: "Ta photo est enregistrée.", url };
}

export async function retirerPhotoProfil(): Promise<void> {
  const { email } = await membreConnecte();
  const admin = clientAdmin();
  const { data } = await admin.from("abonnes").select("photo").eq("email", email).maybeSingle();
  const ancien = (data?.photo as string | null)?.split("/profils/")[1];
  if (ancien) await admin.storage.from("profils").remove([ancien]);
  await admin.from("abonnes").update({ photo: null }).eq("email", email);
  revalidatePath("/", "layout");
}

export async function enregistrerPseudo(_: unknown, f: FormData): Promise<{ ok: boolean; message: string }> {
  const { email } = await membreConnecte();
  const pseudo = String(f.get("pseudo") ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
  if (pseudo.length < 2) return { ok: false, message: "Ton pseudo doit faire au moins 2 caractères." };
  const { error } = await clientAdmin().from("abonnes").update({ pseudo }).eq("email", email);
  if (error) return { ok: false, message: "Ça n'a pas fonctionné. Réessaie dans un instant." };
  revalidatePath("/", "layout");
  return { ok: true, message: "Pseudo enregistré." };
}
