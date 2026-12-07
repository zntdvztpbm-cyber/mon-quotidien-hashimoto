"use server";

import { clientAdmin } from "@/lib/supabase";
import { lecteur } from "@/lib/acces";
import { CUISINES_CHOIX, REGIMES_LIEUX, TYPES_LIEUX, nettoyerInstagram, type Niveau } from "@/lib/lieux";

export type Avis = { id: string; pseudo: string; avatar: string | null; note: number; regimes: string[]; souci: boolean; texte: string; date: string; mien: boolean };

const propre = (x: unknown, max: number) => String(x ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const cleValide = (c: string) => /^(osm:[nwr]\d{1,15}|m:[0-9a-f-]{36})$/.test(c);

export async function chargerAvis(lieu: string): Promise<Avis[]> {
  if (!cleValide(lieu)) return [];
  const { email } = await lecteur();
  const { data } = await clientAdmin()
    .from("lieux_avis")
    .select("id, email, pseudo, note, regimes, souci, texte, cree_le")
    .eq("lieu", lieu)
    .order("cree_le", { ascending: false })
    .limit(50);
  const emails = [...new Set((data ?? []).map((a) => a.email as string))];
  const { data: profils } = emails.length ? await clientAdmin().from("abonnes").select("email, photo").in("email", emails) : { data: [] };
  const avatars = new Map((profils ?? []).map((p) => [p.email as string, (p.photo as string | null) ?? null]));
  return (data ?? []).map((a) => ({
    id: a.id,
    pseudo: a.pseudo,
    avatar: avatars.get(a.email) ?? null,
    note: a.note,
    regimes: a.regimes ?? [],
    souci: !!a.souci,
    texte: a.texte ?? "",
    date: new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date(a.cree_le)),
    mien: !!email && a.email === email,
  }));
}

export async function envoyerAvis(_: unknown, f: FormData): Promise<{ ok: boolean; message: string }> {
  const { email, abonne } = await lecteur();
  if (!email || !abonne) return { ok: false, message: "Connecte-toi pour laisser un avis." };
  const lieu = propre(f.get("lieu"), 60);
  const note = Math.round(Number(f.get("note")));
  const texte = propre(f.get("texte"), 1000);
  const souci = f.get("souci") === "oui";
  const regimes = f.getAll("regimes").map(String).filter((r) => REGIMES_LIEUX.some((x) => x.id === r));
  let pseudo = propre(f.get("pseudo"), 30);
  if (!cleValide(lieu)) return { ok: false, message: "Lieu introuvable." };
  if (!(note >= 1 && note <= 5)) return { ok: false, message: "Choisis une note de 1 à 5 étoiles." };
  if (texte.length < 10) return { ok: false, message: "Écris quelques mots sur ton expérience." };

  const admin = clientAdmin();
  if (pseudo.length >= 2) await admin.from("abonnes").update({ pseudo }).eq("email", email);
  else {
    const { data } = await admin.from("abonnes").select("pseudo").eq("email", email).maybeSingle();
    pseudo = data?.pseudo ?? "";
  }
  if (pseudo.length < 2) return { ok: false, message: "Choisis un pseudo (2 caractères minimum)." };

  const { error } = await admin.from("lieux_avis").upsert(
    { lieu, lieu_nom: propre(f.get("lieu_nom"), 120), email, pseudo, note, regimes, souci, texte, cree_le: new Date().toISOString() },
    { onConflict: "lieu,email" },
  );
  if (error) return { ok: false, message: "L'avis n'a pas pu être enregistré. Réessaie dans un instant." };
  return { ok: true, message: "Merci, ton avis est publié." };
}

export async function supprimerAvis(id: string) {
  const { email } = await lecteur();
  if (!email || !/^[0-9a-f-]{36}$/.test(id)) return;
  await clientAdmin().from("lieux_avis").delete().eq("id", id).eq("email", email);
}

export async function ajouterLieu(_: unknown, f: FormData): Promise<{ ok: boolean; message: string; cle?: string }> {
  const { email, abonne } = await lecteur();
  if (!email || !abonne) return { ok: false, message: "Connecte-toi pour ajouter un lieu." };
  const nom = propre(f.get("nom"), 80);
  const type = String(f.get("type"));
  const lat = Number(f.get("lat"));
  const lon = Number(f.get("lon"));
  const adresse = propre(f.get("adresse"), 140) || null;
  const regimes: Record<string, Niveau> = {};
  for (const r of REGIMES_LIEUX) {
    const v = f.get("r-" + r.id);
    if (v === "option" || v === "100") regimes[r.id] = v;
  }
  if (nom.length < 2) return { ok: false, message: "Indique le nom du lieu." };
  if (!TYPES_LIEUX.some((t) => t.id === type)) return { ok: false, message: "Choisis le type de lieu." };
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return { ok: false, message: "Touche la carte pour placer le lieu." };
  if (!Object.keys(regimes).length) return { ok: false, message: "Indique au moins un régime proposé." };

  // Autres adresses du même établissement : une ligne par adresse, avec le même nom, type et régimes.
  let autres: { adresse: string; lat: number; lon: number }[] = [];
  try {
    autres = (JSON.parse(String(f.get("autres") ?? "[]")) as { adresse: string; lat: number; lon: number }[])
      .filter((a) => Math.abs(Number(a.lat)) <= 90 && Math.abs(Number(a.lon)) <= 180)
      .slice(0, 20);
  } catch {}
  const lignes = [
    { nom, type, lat, lon, adresse, regimes, email },
    ...autres.map((a) => ({ nom, type, lat: Number(a.lat), lon: Number(a.lon), adresse: propre(a.adresse, 140) || null, regimes, email })),
  ];
  // Infos facultatives, les mêmes que dans « Modifier cet établissement ».
  const cuisine = String(f.get("cuisine") ?? "");
  const siteBrut = propre(f.get("site"), 200);
  const site = siteBrut && /^[\w.-]+\.[a-z]{2,}(\/.*)?$|^https?:\/\//i.test(siteBrut) ? siteBrut : siteBrut ? null : "";
  if (site === null) return { ok: false, message: "L'adresse du site ne semble pas valide (ex. : www.monresto.fr)." };
  const tel = propre(f.get("tel"), 30).replace(/[^\d+ .]/g, "");
  const instaBrut = propre(f.get("instagram"), 200);
  const instagram = instaBrut ? nettoyerInstagram(instaBrut) : "";
  if (instaBrut && !instagram) return { ok: false, message: "Écris le compte Instagram, par exemple @lacasadelappel." };
  const precision = propre(f.get("precision"), 120);

  const admin = clientAdmin();
  const { data, error } = await admin.from("lieux").insert(lignes).select("id");
  if (error || !data?.length) return { ok: false, message: "Le lieu n'a pas pu être ajouté. Réessaie dans un instant." };
  const infos = {
    cuisine: CUISINES_CHOIX.includes(cuisine) ? cuisine : null,
    site: site || null,
    tel: tel || null,
    instagram: instagram || null,
    precision: precision || null,
  };
  if (Object.values(infos).some(Boolean)) {
    const { error: e2 } = await admin.from("lieux_infos").upsert(data.map((d) => ({ lieu: "m:" + d.id, email, ...infos })), { onConflict: "lieu" });
    if (e2) console.error("ajouterLieu infos", e2.message);
  }
  return {
    ok: true,
    message: lignes.length > 1 ? `Merci, les ${lignes.length} adresses sont ajoutées à la carte.` : "Merci, le lieu est ajouté à la carte.",
    cle: "m:" + data[0].id,
  };
}

// Photo de la devanture : une par lieu, la plus récente remplace l'ancienne.
export async function envoyerPhoto(f: FormData): Promise<{ ok: boolean; message: string; url?: string }> {
  const { email, abonne } = await lecteur();
  if (!email || !abonne) return { ok: false, message: "Connecte-toi pour ajouter une photo." };
  const lieu = propre(f.get("lieu"), 60);
  const photo = f.get("photo");
  if (!cleValide(lieu)) return { ok: false, message: "Lieu introuvable." };
  if (!(photo instanceof File) || photo.type !== "image/jpeg" || photo.size > 900_000) return { ok: false, message: "La photo n'a pas pu être lue. Essaie avec une autre." };
  const admin = clientAdmin();
  const chemin = `${lieu.replace(":", "_")}/${Date.now()}.jpg`;
  const { error } = await admin.storage.from("devantures").upload(chemin, Buffer.from(await photo.arrayBuffer()), { contentType: "image/jpeg" });
  if (error) return { ok: false, message: "La photo n'a pas pu être envoyée. Réessaie dans un instant." };
  const url = admin.storage.from("devantures").getPublicUrl(chemin).data.publicUrl;
  await admin.from("lieux_photos").upsert({ lieu, url, email, cree_le: new Date().toISOString() }, { onConflict: "lieu" });
  return { ok: true, message: "Merci, la photo est ajoutée.", url };
}

// Compte Instagram du lieu, ajouté par un membre.
export async function enregistrerInstagram(lieu: string, valeur: string): Promise<{ ok: boolean; message: string; instagram?: string }> {
  const { email, abonne } = await lecteur();
  if (!email || !abonne) return { ok: false, message: "Connecte-toi pour ajouter l'Instagram du lieu." };
  const instagram = nettoyerInstagram(valeur);
  if (!cleValide(lieu) || !instagram) return { ok: false, message: "Écris le nom du compte, par exemple @lacasadelappel." };
  const { error } = await clientAdmin().from("lieux_infos").upsert({ lieu, instagram, email, cree_le: new Date().toISOString() }, { onConflict: "lieu" });
  if (error) return { ok: false, message: "Ça n'a pas fonctionné. Réessaie dans un instant." };
  return { ok: true, message: "Merci, c'est ajouté.", instagram };
}

// Type de cuisine du lieu, choisi par un membre quand OpenStreetMap ne le connaît pas.
export async function enregistrerCuisine(lieu: string, cuisine: string): Promise<{ ok: boolean; message: string }> {
  const { email, abonne } = await lecteur();
  if (!email || !abonne) return { ok: false, message: "Connecte-toi pour indiquer la cuisine." };
  if (!cleValide(lieu) || !CUISINES_CHOIX.includes(cuisine)) return { ok: false, message: "Choisis un type de cuisine." };
  const { error } = await clientAdmin().from("lieux_infos").upsert({ lieu, cuisine, email }, { onConflict: "lieu" });
  if (error) return { ok: false, message: "Ça n'a pas fonctionné. Réessaie dans un instant." };
  return { ok: true, message: "Merci, c'est ajouté." };
}

// Un membre signale qu'un lieu propose un régime qu'OpenStreetMap ne connaît pas
// (ex. pâtisseries sans gluten, pain sans gluten le vendredi).
export async function signalerRegime(_: unknown, f: FormData): Promise<{ ok: boolean; message: string; regimes?: Record<string, Niveau>; precision?: string }> {
  const { email, abonne } = await lecteur();
  if (!email || !abonne) return { ok: false, message: "Connecte-toi pour compléter ce lieu." };
  const lieu = propre(f.get("lieu"), 60);
  const regime = String(f.get("regime"));
  const niveau = String(f.get("niveau")) as Niveau;
  const precision = propre(f.get("precision"), 120);
  if (!cleValide(lieu)) return { ok: false, message: "Lieu introuvable." };
  if (!REGIMES_LIEUX.some((r) => r.id === regime) || !["option", "100"].includes(niveau)) return { ok: false, message: "Choisis le régime et ce que le lieu propose." };
  const admin = clientAdmin();
  const { data } = await admin.from("lieux_infos").select("regimes, precision").eq("lieu", lieu).maybeSingle();
  const regimes = { ...((data?.regimes as Record<string, Niveau> | null) ?? {}), [regime]: niveau };
  const ligne: Record<string, unknown> = { lieu, regimes, email };
  if (precision) ligne.precision = precision;
  const { error } = await admin.from("lieux_infos").upsert(ligne, { onConflict: "lieu" });
  if (error) return { ok: false, message: "Ça n'a pas fonctionné. Réessaie dans un instant." };
  return { ok: true, message: "Merci, c'est ajouté pour tout le monde.", regimes, precision: precision || (data?.precision as string | undefined) };
}

// Un membre peut retirer un lieu qu'il a lui-même ajouté (doublon, erreur).
export async function supprimerLieu(cle: string): Promise<{ ok: boolean; message: string }> {
  const { email } = await lecteur();
  const id = cle.startsWith("m:") ? cle.slice(2) : "";
  if (!email || !/^[0-9a-f-]{36}$/.test(id)) return { ok: false, message: "Ce lieu ne peut pas être retiré." };
  const { data } = await clientAdmin().from("lieux").delete().eq("id", id).eq("email", email).select("id");
  if (!data?.length) return { ok: false, message: "Seule la personne qui a ajouté ce lieu peut le retirer." };
  return { ok: true, message: "Le lieu est retiré." };
}

// « Modifier cet établissement » : un membre corrige ou complète toute la fiche (nom, type, cuisine, adresse,
// site, téléphone, Instagram, régimes, précision). Les corrections s'ajoutent à OpenStreetMap pour tout le monde.
export type FicheModifiee = {
  nom: string;
  type: string;
  cuisine: string | null;
  adresse: string | null;
  lat: number | null;
  lon: number | null;
  site: string | null;
  tel: string | null;
  instagram: string | null;
  regimes: Record<string, Niveau>;
  precision: string | null;
};
export async function modifierLieu(_: unknown, f: FormData): Promise<{ ok: boolean; message: string; fiche?: FicheModifiee }> {
  const { email, abonne } = await lecteur();
  if (!email || !abonne) return { ok: false, message: "Connecte-toi pour modifier ce lieu." };
  const lieu = propre(f.get("lieu"), 60);
  if (!cleValide(lieu)) return { ok: false, message: "Lieu introuvable." };
  const nom = propre(f.get("nom"), 80);
  const type = String(f.get("type"));
  const cuisine = String(f.get("cuisine") ?? "");
  if (nom.length < 2) return { ok: false, message: "Écris le nom du lieu." };
  if (!TYPES_LIEUX.some((t) => t.id === type)) return { ok: false, message: "Choisis le type de lieu." };
  if (cuisine && !CUISINES_CHOIX.includes(cuisine)) return { ok: false, message: "Choisis un type de cuisine dans la liste." };
  const lat = Number(f.get("lat"));
  const lon = Number(f.get("lon"));
  const position = f.get("lat") && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  const siteBrut = propre(f.get("site"), 200);
  const site = siteBrut && /^[\w.-]+\.[a-z]{2,}(\/.*)?$|^https?:\/\//i.test(siteBrut) ? siteBrut : siteBrut ? null : "";
  if (site === null) return { ok: false, message: "L'adresse du site ne semble pas valide (ex. : www.monresto.fr)." };
  const tel = propre(f.get("tel"), 30).replace(/[^\d+ .]/g, "");
  const instaBrut = propre(f.get("instagram"), 200);
  const instagram = instaBrut ? nettoyerInstagram(instaBrut) : "";
  if (instaBrut && !instagram) return { ok: false, message: "Écris le compte Instagram, par exemple @lacasadelappel." };
  // Régimes : ce qui est choisi, et « non » pour ce qui était affiché et a été retiré.
  const avant = JSON.parse(String(f.get("regimes_avant") ?? "{}")) as Record<string, string>;
  const regimes: Record<string, string> = {};
  for (const r of REGIMES_LIEUX) {
    const v = String(f.get("r-" + r.id) ?? "");
    if (v === "option" || v === "100") regimes[r.id] = v;
    else if (avant[r.id]) regimes[r.id] = "non";
  }
  const precision = propre(f.get("precision"), 120);
  const ligne = {
    lieu,
    email,
    nom,
    type,
    cuisine: cuisine || null,
    adresse: propre(f.get("adresse"), 140) || null,
    ...(position ? { lat, lon } : {}),
    site: site || null,
    tel: tel || null,
    instagram: instagram || null,
    regimes,
    precision: precision || null,
    modifie_le: new Date().toISOString(),
  };
  const { error } = await clientAdmin().from("lieux_infos").upsert(ligne, { onConflict: "lieu" });
  if (error) {
    console.error("modifierLieu", error.message);
    return { ok: false, message: "Ça n'a pas fonctionné. Réessaie dans un instant." };
  }
  const gardes = Object.fromEntries(Object.entries(regimes).filter(([, v]) => v !== "non")) as Record<string, Niveau>;
  return {
    ok: true,
    message: "Merci, la fiche est mise à jour pour tout le monde.",
    fiche: { nom, type, cuisine: cuisine || null, adresse: ligne.adresse, lat: position ? lat : null, lon: position ? lon : null, site: site || null, tel: tel || null, instagram: instagram || null, regimes: gardes, precision: precision || null },
  };
}
