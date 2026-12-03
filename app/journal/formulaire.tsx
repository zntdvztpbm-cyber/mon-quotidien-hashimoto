"use client";

import { startTransition, useActionState } from "react";
import { enregistrerJournee } from "./actions";

export type Valeurs = {
  sommeil_heures: string;
  coucher: string;
  repas: string;
  energie_matin: string;
  energie_apres_midi: string;
  energie_soir: string;
  ressenti_apres_repas: string;
  cause_supposee: string;
  note_du_soir: string;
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

      <div className="mt-5">
        <label htmlFor="coucher" className="block text-lg font-semibold">
          Heure du coucher
        </label>
        <input id="coucher" name="coucher" defaultValue={valeurs.coucher} placeholder="Par exemple 23 h" className={champ} />
      </div>

      <div className="mt-5">
        <label htmlFor="repas" className="block text-lg font-semibold">
          Tes repas, avec l’heure
        </label>
        <textarea id="repas" name="repas" rows={4} defaultValue={valeurs.repas} className={champ} />
      </div>

      <Energie nom="energie_matin" titre="Énergie le matin" defaut={valeurs.energie_matin} />
      <Energie nom="energie_apres_midi" titre="Énergie l’après-midi" defaut={valeurs.energie_apres_midi} />
      <Energie nom="energie_soir" titre="Énergie le soir" defaut={valeurs.energie_soir} />

      <div className="mt-5">
        <label htmlFor="ressenti_apres_repas" className="block text-lg font-semibold">
          Comment tu te sens environ 2 heures après tes repas ?
        </label>
        <textarea
          id="ressenti_apres_repas"
          name="ressenti_apres_repas"
          rows={3}
          defaultValue={valeurs.ressenti_apres_repas}
          className={champ}
        />
      </div>

      <div className="mt-5">
        <label htmlFor="cause_supposee" className="block text-lg font-semibold">
          Si tu t’es sentie mal, quelle cause supposes-tu ?
        </label>
        <input id="cause_supposee" name="cause_supposee" defaultValue={valeurs.cause_supposee} className={champ} />
      </div>

      <div className="mt-5">
        <label htmlFor="note_du_soir" className="block text-lg font-semibold">
          Ta note du soir
        </label>
        <textarea id="note_du_soir" name="note_du_soir" rows={4} defaultValue={valeurs.note_du_soir} className={champ} />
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
