"use client";

import { useActionState, useState } from "react";
import { enregistrerPseudo, envoyerPhotoProfil, retirerPhotoProfil } from "./photo-actions";

// Recadre la photo en carré de 400 px avant l'envoi (plus léger, et prête pour une bulle ronde).
async function carre(fichier: File) {
  const image = await createImageBitmap(fichier);
  const cote = Math.min(image.width, image.height);
  const toile = document.createElement("canvas");
  toile.width = toile.height = 400;
  toile.getContext("2d")!.drawImage(image, (image.width - cote) / 2, (image.height - cote) / 2, cote, cote, 0, 0, 400, 400);
  const blob = await new Promise<Blob | null>((ok) => toile.toBlob(ok, "image/jpeg", 0.85));
  if (!blob) throw new Error();
  return new File([blob], "profil.jpg", { type: "image/jpeg" });
}

export default function PhotoProfil({ photo: initiale, pseudo }: { photo: string | null; pseudo: string }) {
  const [photo, setPhoto] = useState(initiale);
  const [message, setMessage] = useState("");
  const [res, action, enCours] = useActionState(enregistrerPseudo, null);

  async function choisir(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setMessage("Envoi…");
    try {
      const donnees = new FormData();
      donnees.set("photo", await carre(f));
      const r = await envoyerPhotoProfil(donnees);
      setMessage(r.message);
      if (r.ok && r.url) setPhoto(r.url);
    } catch {
      setMessage("La photo n'a pas pu être lue. Essaie avec une autre.");
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-sauge/30 bg-white px-5 py-5">
      <h2 className="text-lg font-semibold">Ma photo et mon pseudo</h2>
      <p className="text-sm text-brun/70">Ce que les autres membres voient à côté de tes avis et sur la carte.</p>
      <div className="mt-4 flex items-center gap-4">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="Ma photo de profil" className="h-20 w-20 shrink-0 rounded-full object-cover" />
        ) : (
          <span aria-hidden="true" className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-sauge/15 text-3xl font-semibold text-sauge">
            {(pseudo || "?").slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="space-y-1">
          <label className="block cursor-pointer font-semibold text-sauge underline">
            {photo ? "Changer ma photo" : "Ajouter une photo"}
            <input type="file" accept="image/*" onChange={choisir} className="sr-only" />
          </label>
          {photo && (
            <button type="button" onClick={() => retirerPhotoProfil().then(() => setPhoto(null))} className="text-sm text-brun/60 underline">
              Retirer ma photo
            </button>
          )}
          {message && <p className="text-sm text-brun/70">{message}</p>}
        </div>
      </div>
      <form action={action} className="mt-4 flex gap-2">
        <input name="pseudo" defaultValue={pseudo} maxLength={30} placeholder="Ton pseudo" aria-label="Ton pseudo" className="min-w-0 flex-1 rounded-2xl border border-sauge/40 bg-white px-4 py-3 text-lg" />
        <button disabled={enCours} className="rounded-2xl bg-sauge px-4 py-3 font-semibold text-white disabled:opacity-50">
          OK
        </button>
      </form>
      {res && <p className={`mt-1 text-sm ${res.ok ? "text-sauge" : "text-terracotta"}`}>{res.message}</p>}
    </section>
  );
}
