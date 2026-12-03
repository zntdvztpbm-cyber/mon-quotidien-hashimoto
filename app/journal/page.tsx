import { clientAdmin } from "@/lib/supabase";
import { abonneConnecte } from "@/lib/acces";
import { accepterJournal } from "./actions";
import FormulaireJournal from "./formulaire";

const EMAIL_CONTACT = "occhipintilou.lo@gmail.com";

function chaine(valeur: unknown): string {
  return valeur === null || valeur === undefined ? "" : String(valeur);
}

export default async function Journal() {
  const { email, consentement } = await abonneConnecte();

  if (!consentement) {
    return (
      <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
        <h1 className="font-titre text-3xl font-bold leading-tight">Ton journal de bord</h1>
        <p className="mt-4 text-lg leading-relaxed">
          Pour tenir ton journal, tu vas noter des informations sur ta santé : sommeil, repas, énergie, ressenti. Ce sont
          des données sensibles, donc nous avons besoin de ton accord.
        </p>
        <ul className="mt-4 list-inside list-disc leading-relaxed">
          <li>Seule toi les consultes dans ton espace. Elles ne sont ni vendues ni partagées.</li>
          <li>Elles sont stockées chez notre hébergeur Supabase, en Europe (Paris).</li>
          <li>Tu peux demander leur suppression à tout moment en écrivant à {EMAIL_CONTACT}.</li>
        </ul>
        <form action={accepterJournal}>
          <button
            type="submit"
            className="mt-8 block w-full rounded-full bg-terracotta px-6 py-4 text-lg font-semibold text-white"
          >
            J’accepte et je commence
          </button>
        </form>
        <p className="mt-6">
          <a href="/espace" className="text-sauge underline">
            Retour à mon plan
          </a>
        </p>
      </main>
    );
  }

  const aujourdhui = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());
  const { data } = await clientAdmin()
    .from("journal")
    .select("*")
    .eq("email", email)
    .order("jour", { ascending: false })
    .limit(8);

  const lignes = (data ?? []) as Record<string, unknown>[];
  const duJour = lignes.find((l) => chaine(l.jour) === aujourdhui);
  const historique = lignes.filter((l) => chaine(l.jour) !== aujourdhui).slice(0, 7);

  const valeurs = {
    sommeil_heures: chaine(duJour?.sommeil_heures),
    coucher: chaine(duJour?.coucher),
    repas: chaine(duJour?.repas),
    energie_matin: chaine(duJour?.energie_matin),
    energie_apres_midi: chaine(duJour?.energie_apres_midi),
    energie_soir: chaine(duJour?.energie_soir),
    ressenti_apres_repas: chaine(duJour?.ressenti_apres_repas),
    cause_supposee: chaine(duJour?.cause_supposee),
    note_du_soir: chaine(duJour?.note_du_soir),
  };

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      <h1 className="font-titre text-3xl font-bold leading-tight">Ton journal de bord</h1>
      <p className="mt-3 text-lg leading-relaxed">Aujourd’hui, en 30 secondes. Tu peux modifier ta journée jusqu’à minuit.</p>

      <FormulaireJournal valeurs={valeurs} />

      {historique.length > 0 && (
        <section className="mt-14">
          <h2 className="font-titre text-xl font-semibold text-sauge">Tes derniers jours</h2>
          <div className="mt-3 divide-y divide-sauge/30 border-y border-sauge/30">
            {historique.map((l) => (
              <details key={chaine(l.jour)} className="py-4">
                <summary className="cursor-pointer text-lg font-semibold">
                  {new Date(`${chaine(l.jour)}T12:00:00`).toLocaleDateString("fr-FR", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })}
                </summary>
                <p className="mt-2 leading-relaxed">
                  Sommeil : {chaine(l.sommeil_heures) || "–"} h. Énergie : {chaine(l.energie_matin) || "–"} le matin,{" "}
                  {chaine(l.energie_apres_midi) || "–"} l’après-midi, {chaine(l.energie_soir) || "–"} le soir.
                </p>
                {chaine(l.repas) && <p className="mt-2 leading-relaxed">Repas : {chaine(l.repas)}</p>}
                {chaine(l.ressenti_apres_repas) && (
                  <p className="mt-2 leading-relaxed">Après les repas : {chaine(l.ressenti_apres_repas)}</p>
                )}
                {chaine(l.cause_supposee) && <p className="mt-2 leading-relaxed">Cause supposée : {chaine(l.cause_supposee)}</p>}
                {chaine(l.note_du_soir) && <p className="mt-2 leading-relaxed">Note du soir : {chaine(l.note_du_soir)}</p>}
              </details>
            ))}
          </div>
        </section>
      )}

      <p className="mt-10">
        <a href="/espace" className="text-sauge underline">
          Retour à mon plan
        </a>
      </p>
      <p className="mt-6 text-sm leading-relaxed text-brun/70">Ce contenu ne remplace pas le suivi de ton médecin.</p>
    </main>
  );
}
