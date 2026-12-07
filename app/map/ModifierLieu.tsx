"use client";
// « Modifier cet établissement » : tout ce qui se corrige ou se complète sur une fiche, au même endroit.
import { useActionState, useEffect, useState } from "react";
import { CUISINES_CHOIX, REGIMES_LIEUX, TYPES_LIEUX, type Lieu } from "@/lib/lieux";
import { modifierLieu, type FicheModifiee } from "./actions";
import Suggestions from "./Suggestions";

const champ = "mt-1 w-full rounded-2xl border border-sauge/40 bg-white px-4 py-3";

export default function ModifierLieu({
  lieu,
  cuisine,
  instagram,
  precision,
  photo,
  choisirPhoto,
  envoiPhoto,
  autreAdresse,
  annuler,
  fini,
}: {
  lieu: Lieu;
  cuisine: string | null;
  instagram?: string;
  precision?: string;
  photo?: string;
  choisirPhoto: (e: React.ChangeEvent<HTMLInputElement>) => void;
  envoiPhoto: string;
  autreAdresse: () => void;
  annuler: () => void;
  fini: (f: FicheModifiee) => void;
}) {
  const [res, action, enCours] = useActionState(modifierLieu, null);
  const [nom, setNom] = useState(lieu.nom);
  const [adresse, setAdresse] = useState(lieu.adresse ?? "");
  const [adresseAuto, setAdresseAuto] = useState(lieu.adresse ?? "");
  const [position, setPosition] = useState<{ lat: number; lon: number } | null>(null);
  const [insta, setInsta] = useState(instagram ? "@" + instagram : "");
  useEffect(() => {
    if (res?.ok && res.fiche) fini(res.fiche);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [res]);
  const cuisineActuelle = cuisine && CUISINES_CHOIX.includes(cuisine) ? cuisine : "";
  const ville = lieu.adresse?.match(/\d{5}\s+([^,]+)$/)?.[1] ?? "";

  return (
    <form id="form-modifier" action={action} className="mt-4 scroll-mt-4 space-y-4 rounded-2xl border border-sauge/30 bg-creme/40 px-4 py-4">
      <h3 className="font-titre text-lg font-semibold">Modifier cet établissement</h3>
      <input type="hidden" name="lieu" value={lieu.cle} />
      <input type="hidden" name="regimes_avant" value={JSON.stringify(lieu.regimes)} />
      <input type="hidden" name="lat" value={position?.lat ?? ""} />
      <input type="hidden" name="lon" value={position?.lon ?? ""} />

      <label className="block">
        <span className="font-semibold">Nom</span>
        <input name="nom" required maxLength={80} value={nom} onChange={(e) => setNom(e.target.value)} className={champ} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="font-semibold">Type</span>
          <select name="type" defaultValue={lieu.type} className={champ}>
            {TYPES_LIEUX.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="font-semibold">Cuisine</span>
          <select name="cuisine" defaultValue={cuisineActuelle} className={champ}>
            <option value="">{cuisine && !cuisineActuelle ? cuisine : "Non précisée"}</option>
            {CUISINES_CHOIX.map((c) => (
              <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="font-semibold">Adresse</span>
        <input
          name="adresse"
          maxLength={140}
          autoComplete="off"
          value={adresse}
          onChange={(e) => {
            setAdresse(e.target.value);
            setPosition(null);
          }}
          className={champ}
        />
      </label>
      <Suggestions
        texte={adresse === adresseAuto ? "" : adresse}
        mode="adresse"
        centre={() => ({ lat: lieu.lat, lon: lieu.lon })}
        choisir={(x) => {
          setAdresse(x.adresse);
          setAdresseAuto(x.adresse);
          setPosition({ lat: x.lat, lon: x.lon });
        }}
      />
      {position && <p className="-mt-2 text-sm text-sauge">Le lieu sera déplacé à cette adresse sur la carte.</p>}

      <label className="block">
        <span className="font-semibold">Site internet</span>
        <input name="site" maxLength={200} inputMode="url" autoCapitalize="none" defaultValue={lieu.site ?? ""} placeholder="www.monresto.fr" className={champ} />
      </label>
      <label className="block">
        <span className="font-semibold">Téléphone</span>
        <input name="tel" maxLength={30} inputMode="tel" defaultValue={lieu.tel?.split(";")[0] ?? ""} className={champ} />
      </label>
      <label className="block">
        <span className="font-semibold">Instagram</span>
        <input name="instagram" maxLength={200} autoCapitalize="none" value={insta} onChange={(e) => setInsta(e.target.value)} placeholder="@compte ou lien du profil" className={champ} />
        <a
          href={`https://duckduckgo.com/?q=${encodeURIComponent(`\\site:instagram.com ${nom} ${ville}`.trim())}`}
          target="_blank"
          rel="noreferrer"
          className="mt-1 inline-block text-sm font-semibold text-sauge underline"
        >
          Chercher « {nom} » sur Instagram
        </a>
      </label>

      <fieldset>
        <legend className="font-semibold">Ce que le lieu propose</legend>
        <div className="mt-2 space-y-2">
          {REGIMES_LIEUX.map((r) => (
            <label key={r.id} className="flex items-center justify-between gap-3">
              <span>{r.label}</span>
              <select name={"r-" + r.id} defaultValue={lieu.regimes[r.id] ?? ""} className="rounded-xl border border-sauge/40 bg-white px-3 py-2 text-sm">
                <option value="">Non</option>
                <option value="option">Des options</option>
                <option value="100">100 %</option>
              </select>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="font-semibold">Une précision ?</span>
        <input name="precision" maxLength={120} defaultValue={precision ?? ""} placeholder="Ex. : pain sans gluten le vendredi" className={champ} />
      </label>

      <div className="space-y-2 border-t border-sauge/20 pt-3 text-sm">
        <label className="inline-block cursor-pointer font-semibold text-sauge underline">
          {photo ? "Changer la photo de la devanture" : "Ajouter une photo de la devanture"}
          <input type="file" accept="image/*" onChange={choisirPhoto} className="sr-only" />
        </label>
        {envoiPhoto ? <p className="text-brun/70">{envoiPhoto}</p> : <p className="text-xs text-brun/60">Photographie la devanture, sans personne reconnaissable.</p>}
        <button type="button" onClick={autreAdresse} className="block font-semibold text-sauge underline">
          Ajouter une autre adresse de cet établissement
        </button>
      </div>

      {res && !res.ok && <p className="text-sm text-terracotta">{res.message}</p>}
      <div className="flex gap-3">
        <button disabled={enCours} className="flex-1 rounded-2xl bg-sauge px-4 py-3 font-semibold text-white disabled:opacity-50">
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </button>
        <button type="button" onClick={annuler} className="rounded-2xl px-4 py-3 font-semibold text-brun/70">
          Annuler
        </button>
      </div>
    </form>
  );
}
