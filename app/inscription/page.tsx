"use client";
// Fiche d'inscription : compte, profil, mesures et santé sur une seule page. Le compte est créé en accès gratuit.
import { useState, useTransition } from "react";
import { creerCompte } from "./actions";
import { maladiesChoix, regimes, gGenes, besoins, phasesHashimoto } from "../app/donnees";
import { NIVEAUX } from "@/lib/besoins";

const champ = "mt-2 block w-full rounded-2xl border border-sauge/40 bg-white px-5 py-4 text-lg";
const titre = "font-titre text-2xl font-semibold text-sauge";

// Recadre la photo en carré de 400 px (plus légère, prête pour une bulle ronde).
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

function Oeil({ visible }: { visible: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {!visible && <path d="M4 4l16 16" />}
    </svg>
  );
}

function MotDePasse({ nom, label, auto }: { nom: string; label: string; auto: string }) {
  const [voir, setVoir] = useState(false);
  return (
    <label className="block text-lg font-semibold">
      {label}
      <span className="relative mt-2 block">
        <input name={nom} type={voir ? "text" : "password"} autoComplete={auto} minLength={8} required className={champ.replace("mt-2 ", "") + " pr-14"} />
        <button type="button" onClick={() => setVoir(!voir)} aria-label={voir ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="absolute inset-y-0 right-3 flex items-center px-2 text-brun/60">
          <Oeil visible={voir} />
        </button>
      </span>
    </label>
  );
}

function Puces({ nom, options }: { nom: string; options: { id: string; label: string }[] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {options.map((o) => (
        <label key={o.id} className={`${o.id === "cycle" ? "femmes " : ""}flex cursor-pointer items-center gap-2 rounded-full border border-sauge/40 bg-white px-4 py-2 has-[:checked]:border-sauge has-[:checked]:bg-sauge/10 has-[:checked]:font-semibold`}>
          <input type="checkbox" name={nom} value={o.id} className="h-5 w-5 accent-sauge" />
          {o.label}
        </label>
      ))}
    </div>
  );
}

export default function Inscription() {
  const [photo, setPhoto] = useState<File | null>(null);
  const [apercu, setApercu] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [enCours, demarrer] = useTransition();

  async function choisir(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      const c = await carre(f);
      setPhoto(c);
      setApercu(URL.createObjectURL(c));
    } catch {
      setMessage("La photo n'a pas pu être lue. Essaie avec une autre.");
    }
  }

  function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget);
    donnees.delete("photo_choix");
    if (photo) donnees.set("photo", photo);
    setMessage("");
    demarrer(async () => {
      const r = await creerCompte(donnees);
      if (r?.message) {
        setMessage(r.message);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      <a href="/" className="text-sm font-semibold text-sauge underline">
        ← Retour
      </a>
      <h1 className="mt-4 font-titre text-3xl font-bold leading-tight">Créer mon compte</h1>
      <p className="mt-2 leading-relaxed text-brun/80">Gratuit, sans carte bancaire. Tu pourras tout modifier ensuite dans « Mon compte ».</p>

      {message && (
        <p role="alert" className="mt-5 rounded-2xl border border-terracotta px-5 py-4 text-lg text-terracotta">
          {message}
        </p>
      )}

      <form onSubmit={envoyer} className="mt-8 space-y-10">
        <style>{`form:has(input[name=sexe][value=homme]:checked) .femmes{display:none!important}`}</style>
        <section className="space-y-5">
          <h2 className={titre}>Mon compte</h2>
          <label className="block text-lg font-semibold">
            Adresse e-mail
            <input name="email" type="email" autoComplete="email" inputMode="email" required className={champ} />
          </label>
          <MotDePasse nom="motdepasse" label="Mot de passe (8 caractères minimum)" auto="new-password" />
          <MotDePasse nom="confirmation" label="Confirmation du mot de passe" auto="new-password" />
        </section>

        <section className="space-y-5">
          <h2 className={titre}>Mon profil</h2>
          <div className="flex items-center gap-4">
            {apercu ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={apercu} alt="Ma photo de profil" className="h-20 w-20 shrink-0 rounded-full object-cover" />
            ) : (
              <span aria-hidden="true" className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-sauge/15 text-sauge">
                <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
                </svg>
              </span>
            )}
            <label className="cursor-pointer font-semibold text-sauge underline">
              {apercu ? "Changer ma photo" : "Ajouter une photo (facultatif)"}
              <input name="photo_choix" type="file" accept="image/*" onChange={choisir} className="sr-only" />
            </label>
          </div>
          <label className="block text-lg font-semibold">
            Pseudo
            <span className="block text-sm font-normal text-brun/70">Ce que les autres membres voient à côté de tes avis.</span>
            <input name="pseudo" maxLength={30} minLength={2} required className={champ} />
          </label>
          <label className="block text-lg font-semibold">
            Prénom
            <input name="prenom" autoComplete="given-name" maxLength={40} required className={champ} />
          </label>
          <label className="block text-lg font-semibold">
            Date de naissance
            <input name="naissance" type="date" autoComplete="bday" required className={champ} />
          </label>
        </section>

        <section className="space-y-5">
          <h2 className={titre}>Mes mesures et mon activité</h2>
          <fieldset>
            <legend className="text-lg font-semibold">Sexe</legend>
            <div className="mt-2 flex gap-3">
              {[
                ["femme", "Femme"],
                ["homme", "Homme"],
              ].map(([v, l]) => (
                <label key={v} className="flex flex-1 cursor-pointer items-center gap-3 rounded-2xl border border-sauge/40 bg-white px-5 py-4 text-lg">
                  <input type="radio" name="sexe" value={v} required className="h-5 w-5 accent-sauge" />
                  {l}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block text-lg font-semibold">
            Taille (en cm)
            <input name="taille_cm" inputMode="numeric" placeholder="165" required className={champ} />
          </label>
          <label className="block text-lg font-semibold">
            Poids (en kg)
            <input name="poids_kg" inputMode="decimal" placeholder="62" required className={champ} />
          </label>
          <fieldset>
            <legend className="text-lg font-semibold">Ton activité au quotidien, sans compter le sport</legend>
            <div className="mt-2 space-y-3">
              {NIVEAUX.map((n) => (
                <label key={n.valeur} className="flex cursor-pointer items-start gap-4 rounded-2xl border border-sauge/40 bg-white px-5 py-4">
                  <input type="radio" name="nap" value={n.valeur} required className="mt-1 h-5 w-5 accent-sauge" />
                  <span>
                    <span className="block text-lg">{n.label}</span>
                    <span className="block text-sm text-brun/70">{n.aide}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="space-y-6">
          <h2 className={titre}>Ma santé</h2>
          <fieldset>
            <legend className="text-lg font-semibold">Ta situation</legend>
            <p className="text-sm text-brun/70">Tu peux en cocher plusieurs.</p>
            <div className="mt-2 flex flex-col gap-2">
              <style>{`.bloc-thyroide{display:none;order:2}form:has(input[name=maladie][value=hashimoto]:checked) .bloc-thyroide,form:has(input[name=maladie][value=basedow]:checked) .bloc-thyroide{display:block}form:has(input[name=maladie][value=hashimoto]:not(:checked)) .bloc-thyroide{order:4}`}</style>
              {maladiesChoix.map((m, i) => (
                <label key={m.id} style={{ order: i * 2 + 1 }} className={`${m.id === "sopk" ? "femmes " : ""}flex cursor-pointer items-center gap-4 rounded-2xl border border-sauge/40 bg-white px-5 py-3 text-lg`}>
                  <input type="checkbox" name="maladie" value={m.id} className="h-5 w-5 accent-sauge" />
                  {m.label}
                </label>
              ))}
              <label className="bloc-thyroide ml-4 rounded-2xl border-l-4 border-sauge bg-white px-5 py-4 text-lg font-semibold">
                Où en est ta thyroïde en ce moment ?
                <select name="phase" defaultValue="inconnu" className={champ}>
                  {phasesHashimoto.map((ph) => (
                    <option key={ph.id} value={ph.id}>
                      {ph.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-lg font-semibold">Tes régimes alimentaires</legend>
            <p className="text-sm text-brun/70">Tu peux en cocher plusieurs.</p>
            <Puces nom="regime" options={regimes.map((r) => ({ id: r.id as string, label: r.label }))} />
          </fieldset>
          <fieldset>
            <legend className="text-lg font-semibold">Qu&rsquo;est-ce qui te pèse le plus au quotidien ?</legend>
            <p className="text-sm text-brun/70">Facultatif, tu peux en cocher plusieurs.</p>
            <Puces nom="gene" options={gGenes} />
          </fieldset>
          <fieldset>
            <legend className="text-lg font-semibold">De quoi aurais-tu le plus besoin ?</legend>
            <p className="text-sm text-brun/70">Facultatif, tu peux en cocher plusieurs.</p>
            <Puces nom="besoin" options={besoins} />
          </fieldset>
        </section>

        <label className="flex cursor-pointer items-start gap-4 rounded-2xl bg-sauge/10 px-5 py-4">
          <input type="checkbox" name="accord" value="oui" required className="mt-1 h-5 w-5 accent-sauge" />
          <span className="leading-relaxed">
            J&rsquo;accepte qu&rsquo;Alliée enregistre ces informations, dont ma situation de santé, pour personnaliser mon
            plan. Je peux les modifier ou demander leur suppression à tout moment.
          </span>
        </label>

        <button type="submit" disabled={enCours} className="block w-full rounded-full bg-sauge px-6 py-4 text-lg font-semibold text-white disabled:opacity-60">
          {enCours ? "Création du compte…" : "Valider mon inscription"}
        </button>
        <a href="/connexion" className="block text-center font-semibold text-sauge underline">
          J&rsquo;ai déjà un compte
        </a>
      </form>
    </main>
  );
}
