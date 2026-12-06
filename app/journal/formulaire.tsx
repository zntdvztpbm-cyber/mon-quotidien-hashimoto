"use client";

import { startTransition, useActionState } from "react";
import { enregistrerJournee } from "./actions";

export type Valeurs = {
  sommeil_heures: string;
  coucher: string;
  energie_matin: string;
  energie_apres_midi: string;
  ressenti_apres_midi: string;
  repas_collation: string;
  heure_collation: string;
  repas_matin: string;
  heure_matin: string;
  ressenti_matin: string;
  repas_midi: string;
  heure_midi: string;
  ressenti_midi: string;
  repas_soir: string;
  heure_soir: string;
  ressenti_soir: string;
  note_du_soir: string;
  gratitudes: string;
};

const champ = "mt-2 block w-full rounded-2xl border border-sauge/40 bg-white px-5 py-4 text-lg";

function Energie({ nom, titre, defaut }: { nom: string; titre: string; defaut: string }) {
  return (
    <div className="mt-5">
      <label htmlFor={nom} className="block text-lg font-semibold">
        {titre}
      </label>
      <select id={nom} name={nom} defaultValue={defaut} className={champ}>
        <option value="">Non renseignée</option>
        <option value="1">1 – très basse</option>
        <option value="2">2 – basse</option>
        <option value="3">3 – moyenne</option>
        <option value="4">4 – bonne</option>
        <option value="5">5 – très bonne</option>
      </select>
    </div>
  );
}

// Un repas : ce que j'ai mangé, à quelle heure, puis comment je me sens après.
function Repas({ cle, titre, apres, valeurs }: { cle: "matin" | "midi" | "soir" | "collation"; titre: string; apres?: string; valeurs: Valeurs }) {
  return (
    <>
      <div className="mt-5">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor={`repas_${cle}`} className="text-lg font-semibold">
            {titre}
          </label>
          {/* Heure du repas, à côté de l'intitulé. Grisée tant qu'elle n'est pas choisie (l'iPhone y affiche l'heure actuelle). */}
          <input
            type="time"
            name={`heure_${cle}`}
            aria-label={`Heure : ${titre.toLowerCase()}`}
            defaultValue={valeurs[`heure_${cle}`]}
            data-vide={valeurs[`heure_${cle}`] ? "0" : "1"}
            onInput={(e) => (e.currentTarget.dataset.vide = e.currentTarget.value ? "0" : "1")}
            className="rounded-xl border border-sauge/40 bg-white px-3 py-2 text-lg data-[vide=1]:text-brun/35"
          />
        </div>
        <textarea id={`repas_${cle}`} name={`repas_${cle}`} rows={2} defaultValue={valeurs[`repas_${cle}`]} placeholder="Ce que tu as mangé" className={champ} />
      </div>
      {apres && cle !== "collation" && (
      <div className="mt-5">
        <label htmlFor={`ressenti_${cle}`} className="block text-lg font-semibold">
          {apres}
        </label>
        <textarea
          id={`ressenti_${cle}`}
          name={`ressenti_${cle}`}
          rows={2}
          defaultValue={valeurs[`ressenti_${cle}`]}
          placeholder="Par exemple : bien, ballonnée, fatiguée, mal au ventre…"
          className={champ}
        />
      </div>
      )}
    </>
  );
}

export default function FormulaireJournal({ valeurs, jour }: { valeurs: Valeurs; jour: string }) {
  const [message, envoyer, enCours] = useActionState(enregistrerJournee, "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const donnees = new FormData(e.currentTarget);
        startTransition(() => envoyer(donnees));
      }}
    >
      <input type="hidden" name="jour" value={jour} />

      <div className="mt-5">
        <label htmlFor="sommeil_heures" className="block text-lg font-semibold">
          Heures de sommeil cette nuit
        </label>
        <input
          id="sommeil_heures"
          name="sommeil_heures"
          inputMode="decimal"
          defaultValue={valeurs.sommeil_heures}
          placeholder="Par exemple 7,5"
          className={champ}
        />
      </div>

      <Energie nom="energie_matin" titre="Énergie le matin" defaut={valeurs.energie_matin} />

      <Repas cle="matin" titre="Mon petit-déjeuner" apres="Comment je me sens après mon petit-déjeuner ?" valeurs={valeurs} />
      <Repas cle="midi" titre="Mon déjeuner" apres="Comment je me sens après mon déjeuner ?" valeurs={valeurs} />

      <Energie nom="energie_apres_midi" titre="Énergie l’après-midi" defaut={valeurs.energie_apres_midi} />

      <Repas cle="collation" titre="Ma collation (facultatif)" valeurs={valeurs} />

      <div className="mt-5">
        <label htmlFor="ressenti_apres_midi" className="block text-lg font-semibold">
          Comment je me sens cet après-midi ?
        </label>
        <textarea
          id="ressenti_apres_midi"
          name="ressenti_apres_midi"
          rows={2}
          defaultValue={valeurs.ressenti_apres_midi}
          placeholder="Par exemple : en forme, coup de fatigue, maux de tête…"
          className={champ}
        />
      </div>

      <Repas cle="soir" titre="Mon dîner" apres="Comment je me sens après mon dîner ?" valeurs={valeurs} />

      <div className="mt-5">
        <label htmlFor="gratitudes" className="block text-lg font-semibold">
          Gratitudes et intention
        </label>
        <textarea
          id="gratitudes"
          name="gratitudes"
          rows={3}
          defaultValue={valeurs.gratitudes}
          placeholder="Ce qui t'a fait du bien aujourd'hui, et ton intention pour demain"
          className={champ}
        />
      </div>

      <div className="mt-5">
        <label htmlFor="note_du_soir" className="block text-lg font-semibold">
          Notes personnelles
        </label>
        <textarea id="note_du_soir" name="note_du_soir" rows={4} defaultValue={valeurs.note_du_soir} className={champ} />
      </div>

      <div className="mt-5">
        <label htmlFor="coucher" className="block text-lg font-semibold">
          Heure du coucher
        </label>
        <input id="coucher" name="coucher" type="time" defaultValue={valeurs.coucher} className={champ} />
      </div>

      <button
        type="submit"
        disabled={enCours}
        className="mt-8 block w-full rounded-full bg-terracotta px-6 py-4 text-lg font-semibold text-white disabled:opacity-60"
      >
        {enCours ? "Enregistrement…" : "Enregistrer ma journée"}
      </button>
      {message && (
        <p role="status" className="mt-4 text-lg leading-relaxed">
          {message}
        </p>
      )}
    </form>
  );
}
