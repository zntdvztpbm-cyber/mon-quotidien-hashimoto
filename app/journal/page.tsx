import { clientAdmin } from "@/lib/supabase";
import { abonneConnecte } from "@/lib/acces";
import { accepterJournal } from "./actions";
import FormulaireJournal from "./formulaire";

const EMAIL_CONTACT = "occhipintilou.lo@gmail.com";

function chaine(valeur: unknown): string {
  return valeur === null || valeur === undefined ? "" : String(valeur);
}

function jourValide(j: unknown): j is string {
  if (typeof j !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(j)) return false;
  const d = new Date(`${j}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === j;
}

function moisValide(m: unknown): m is string {
  return typeof m === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
}

function decalerMois(mois: string, delta: number): string {
  const [a, m] = mois.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1 + delta, 1)).toISOString().slice(0, 7);
}

const JOURS_SEMAINE = ["L", "M", "M", "J", "V", "S", "D"];

export default async function Journal({
  searchParams,
}: {
  searchParams: Promise<{ jour?: string; mois?: string }>;
}) {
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

  const params = await searchParams;
  const aujourdhui = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());
  const moisActuel = aujourdhui.slice(0, 7);

  const jourChoisi = jourValide(params.jour) && params.jour <= aujourdhui ? params.jour : aujourdhui;
  const mois = moisValide(params.mois) && params.mois <= moisActuel ? params.mois : jourChoisi.slice(0, 7);

  const [annee, numMois] = mois.split("-").map(Number);
  const nbJours = new Date(Date.UTC(annee, numMois, 0)).getUTCDate();
  const decalage = (new Date(Date.UTC(annee, numMois - 1, 1)).getUTCDay() + 6) % 7;

  const base = clientAdmin();
  const [{ data: dansLeMois }, { data: duJour }] = await Promise.all([
    base
      .from("journal")
      .select("jour")
      .eq("email", email)
      .gte("jour", `${mois}-01`)
      .lte("jour", `${mois}-${String(nbJours).padStart(2, "0")}`),
    base.from("journal").select("*").eq("email", email).eq("jour", jourChoisi).maybeSingle(),
  ]);

  const remplis = new Set((dansLeMois ?? []).map((l: Record<string, unknown>) => chaine(l.jour)));
  const ligne = (duJour ?? null) as Record<string, unknown> | null;

  const valeurs = {
    sommeil_heures: chaine(ligne?.sommeil_heures),
    coucher: chaine(ligne?.coucher),
    repas: chaine(ligne?.repas),
    energie_matin: chaine(ligne?.energie_matin),
    energie_apres_midi: chaine(ligne?.energie_apres_midi),
    energie_soir: chaine(ligne?.energie_soir),
    ressenti_apres_repas: chaine(ligne?.ressenti_apres_repas),
    cause_supposee: chaine(ligne?.cause_supposee),
    note_du_soir: chaine(ligne?.note_du_soir),
  };

  const dateLongue = new Date(`${jourChoisi}T12:00:00Z`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const nomMois = new Date(Date.UTC(annee, numMois - 1, 1)).toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const estAujourdhui = jourChoisi === aujourdhui;
  const moisPrecedent = decalerMois(mois, -1);
  const moisSuivant = decalerMois(mois, 1);

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      <h1 className="font-titre text-3xl font-bold leading-tight">Ton journal de bord</h1>

      <section aria-label="Calendrier" className="mt-6 rounded-2xl border border-sauge/30 bg-white p-4">
        <div className="flex items-center justify-between">
          <a
            href={`/journal?mois=${moisPrecedent}&jour=${jourChoisi}`}
            aria-label="Mois précédent"
            className="rounded-full px-4 py-2 text-xl text-sauge"
          >
            ←
          </a>
          <p className="font-semibold capitalize">{nomMois}</p>
          {mois < moisActuel ? (
            <a
              href={`/journal?mois=${moisSuivant}&jour=${jourChoisi}`}
              aria-label="Mois suivant"
              className="rounded-full px-4 py-2 text-xl text-sauge"
            >
              →
            </a>
          ) : (
            <span className="px-4 py-2 text-xl text-brun/20">→</span>
          )}
        </div>

        <div className="mt-2 grid grid-cols-7 gap-1 text-center text-sm">
          {JOURS_SEMAINE.map((j, i) => (
            <div key={i} className="py-1 font-semibold text-brun/60">
              {j}
            </div>
          ))}
          {Array.from({ length: decalage }).map((_, i) => (
            <div key={`vide-${i}`} />
          ))}
          {Array.from({ length: nbJours }).map((_, i) => {
            const n = i + 1;
            const cle = `${mois}-${String(n).padStart(2, "0")}`;
            const futur = cle > aujourdhui;
            const choisi = cle === jourChoisi;
            const rempli = remplis.has(cle);
            const classes = `flex h-11 flex-col items-center justify-center rounded-full ${
              choisi ? "bg-sauge text-white" : futur ? "text-brun/25" : "text-brun"
            }`;
            const contenu = (
              <>
                <span>{n}</span>
                <span
                  className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                    rempli ? (choisi ? "bg-white" : "bg-terracotta") : "bg-transparent"
                  }`}
                />
              </>
            );
            return futur ? (
              <div key={cle} className={classes}>
                {contenu}
              </div>
            ) : (
              <a key={cle} href={`/journal?mois=${mois}&jour=${cle}`} className={classes}>
                {contenu}
              </a>
            );
          })}
        </div>
        <p className="mt-3 text-center text-sm text-brun/70">Un point = une journée déjà remplie.</p>
      </section>

      <h2 className="mt-10 font-titre text-2xl font-semibold capitalize text-sauge">{dateLongue}</h2>
      <p className="mt-2 leading-relaxed">
        {estAujourdhui
          ? "Aujourd’hui, en 30 secondes."
          : "Tu consultes ou complètes une journée passée."}{" "}
        {ligne ? "Tu peux modifier ce que tu as noté." : "Rien de noté pour ce jour pour le moment."}
      </p>
      {!estAujourdhui && (
        <p className="mt-2">
          <a href="/journal" className="font-semibold text-terracotta underline">
            Revenir à aujourd’hui
          </a>
        </p>
      )}

      <FormulaireJournal key={jourChoisi} jour={jourChoisi} valeurs={valeurs} />

      <p className="mt-10">
        <a href="/espace" className="text-sauge underline">
          Retour à mon plan
        </a>
      </p>
      <p className="mt-6 text-sm leading-relaxed text-brun/70">Ce contenu ne remplace pas le suivi de ton médecin.</p>
    </main>
  );
}
