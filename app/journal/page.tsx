import { clientAdmin } from "@/lib/supabase";
import { lecteur } from "@/lib/acces";
import Verrou, { Bandeau } from "../Verrou";
import { accepterJournal } from "./actions";
import FormulaireJournal from "./formulaire";

const EMAIL_CONTACT = "occhipintilou.lo@gmail.com";

const MOIS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];
const JOURS_SEMAINE = ["L", "M", "M", "J", "V", "S", "D"];
const ANNEE_MIN = 2020;
const ANNEE_MAX = 2100;

function chaine(valeur: unknown): string {
  return valeur === null || valeur === undefined ? "" : String(valeur);
}

function jourValide(j: unknown): j is string {
  if (typeof j !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(j)) return false;
  const d = new Date(`${j}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === j;
}

function anneeValide(a: unknown): a is string {
  if (typeof a !== "string" || !/^\d{4}$/.test(a)) return false;
  const n = Number(a);
  return n >= ANNEE_MIN && n <= ANNEE_MAX;
}

export default async function Journal({
  searchParams,
}: {
  searchParams: Promise<{ jour?: string; annee?: string }>;
}) {
  const { email, abonne, consentement } = await lecteur();

  if (abonne && !consentement) {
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

  const jourChoisi = jourValide(params.jour) && params.jour <= aujourdhui ? params.jour : aujourdhui;
  const annee = anneeValide(params.annee) ? Number(params.annee) : Number(jourChoisi.slice(0, 4));

  const base = clientAdmin();
  const [{ data: dansLAnnee }, { data: duJour }] = email
    ? await Promise.all([
        base.from("journal").select("jour").eq("email", email).gte("jour", `${annee}-01-01`).lte("jour", `${annee}-12-31`),
        base.from("journal").select("*").eq("email", email).eq("jour", jourChoisi).maybeSingle(),
      ])
    : [{ data: [] }, { data: null }];

  const remplis = new Set((dansLAnnee ?? []).map((l: Record<string, unknown>) => chaine(l.jour)));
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
  const estAujourdhui = jourChoisi === aujourdhui;

  return (
    <main className="mx-auto max-w-3xl px-6 pb-16 pt-10">
      {!abonne && <Bandeau />}
      <h1 className="font-titre text-3xl font-bold leading-tight">Ton journal de bord</h1>

      <section aria-label="Calendrier de l’année" className="mt-6 rounded-2xl border border-sauge/30 bg-white p-4">
        <div className="flex items-center justify-between">
          {annee > ANNEE_MIN ? (
            <a
              href={`/journal?annee=${annee - 1}&jour=${jourChoisi}`}
              aria-label="Année précédente"
              className="rounded-full px-4 py-2 text-xl text-sauge"
            >
              ←
            </a>
          ) : (
            <span className="px-4 py-2 text-xl text-brun/20">←</span>
          )}
          <p className="font-titre text-2xl font-semibold">{annee}</p>
          {annee < ANNEE_MAX ? (
            <a
              href={`/journal?annee=${annee + 1}&jour=${jourChoisi}`}
              aria-label="Année suivante"
              className="rounded-full px-4 py-2 text-xl text-sauge"
            >
              →
            </a>
          ) : (
            <span className="px-4 py-2 text-xl text-brun/20">→</span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
          {MOIS.map((nomMois, indexMois) => {
            const nbJours = new Date(Date.UTC(annee, indexMois + 1, 0)).getUTCDate();
            const decalage = (new Date(Date.UTC(annee, indexMois, 1)).getUTCDay() + 6) % 7;
            return (
              <div key={nomMois}>
                <p className="mb-1 text-center font-semibold text-sauge">{nomMois}</p>
                <div className="grid grid-cols-7 gap-0.5 text-center text-xs">
                  {JOURS_SEMAINE.map((j, i) => (
                    <div key={i} className="py-0.5 font-semibold text-brun/50">
                      {j}
                    </div>
                  ))}
                  {Array.from({ length: decalage }).map((_, i) => (
                    <div key={`vide-${i}`} />
                  ))}
                  {Array.from({ length: nbJours }).map((_, i) => {
                    const n = i + 1;
                    const cle = `${annee}-${String(indexMois + 1).padStart(2, "0")}-${String(n).padStart(2, "0")}`;
                    const futur = cle > aujourdhui;
                    const choisi = cle === jourChoisi;
                    const rempli = remplis.has(cle);
                    const estAuj = cle === aujourdhui;
                    const apparence = choisi
                      ? "bg-sauge font-semibold text-white"
                      : rempli
                        ? "bg-terracotta/90 font-semibold text-white"
                        : futur
                          ? "text-brun/25"
                          : "text-brun";
                    const classes = `flex h-8 items-center justify-center rounded-full ${apparence} ${
                      estAuj && !choisi ? "ring-2 ring-sauge" : ""
                    }`;
                    return futur ? (
                      <div key={cle} className={classes}>
                        {n}
                      </div>
                    ) : (
                      <a key={cle} href={`/journal?annee=${annee}&jour=${cle}#jour`} className={classes}>
                        {n}
                      </a>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm text-brun/70">
          <span>
            <span className="mr-1.5 inline-block h-3 w-3 rounded-full bg-terracotta/90 align-middle" />
            journée remplie
          </span>
          <span>
            <span className="mr-1.5 inline-block h-3 w-3 rounded-full bg-sauge align-middle" />
            jour affiché
          </span>
          <span>
            <span className="mr-1.5 inline-block h-3 w-3 rounded-full ring-2 ring-sauge align-middle" />
            aujourd’hui
          </span>
        </p>
      </section>

      <div className="mx-auto max-w-xl">
        <h2 id="jour" className="mt-10 scroll-mt-6 font-titre text-2xl font-semibold capitalize text-sauge">
          {dateLongue}
        </h2>
        <p className="mt-2 leading-relaxed">
          {estAujourdhui ? "Aujourd’hui, en 30 secondes." : "Tu consultes ou complètes une journée passée."}{" "}
          {ligne ? "Tu peux modifier ce que tu as noté." : "Rien de noté pour ce jour pour le moment."}
        </p>
        {!estAujourdhui && (
          <p className="mt-2">
            <a href="/journal#jour" className="font-semibold text-terracotta underline">
              Revenir à aujourd’hui
            </a>
          </p>
        )}

        <Verrou actif={!abonne}>
          <FormulaireJournal key={jourChoisi} jour={jourChoisi} valeurs={valeurs} />
        </Verrou>

        <p className="mt-10">
          <a href="/espace" className="text-sauge underline">
            Retour à mon plan
          </a>
        </p>
        <p className="mt-6 text-sm leading-relaxed text-brun/70">Ce contenu ne remplace pas le suivi de ton médecin.</p>
      </div>
    </main>
  );
}
