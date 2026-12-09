import Link from "next/link";
import { clientAdmin } from "@/lib/supabase";
import { lecteur } from "@/lib/acces";
import Verrou, { Bandeau } from "../Verrou";
import { accepterJournal } from "./actions";
import FormulaireJournal from "./formulaire";
import Cycle from "./cycle";
import { prevision, SYMPTOMES } from "./cycle-donnees";
import { enregistrerDurees } from "./cycle-actions";
import Recherche from "./Recherche";
import { MALADIES_INTESTIN, resumePassage } from "./transit-donnees";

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
  searchParams: Promise<{ jour?: string; annee?: string; calendrier?: string }>;
}) {
  const { email, abonne, consentement, membre, pathologies } = await lecteur();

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
  const recents = new Set(Array.from({ length: 14 }, (_, i) => new Date(Date.parse(`${aujourdhui}T12:00:00Z`) - i * 86400000).toISOString().slice(0, 10)));

  const jourChoisi = jourValide(params.jour) && params.jour <= aujourdhui ? params.jour : aujourdhui;
  const annee = anneeValide(params.annee) ? Number(params.annee) : Number(jourChoisi.slice(0, 4));

  const base = clientAdmin();
  const [{ data: dansLAnnee }, { data: duJour }] = email
    ? await Promise.all([
        base.from("journal").select("jour").eq("email", email).gte("jour", `${annee}-01-01`).lte("jour", `${annee}-12-31`),
        base.from("journal").select("*").eq("email", email).eq("jour", jourChoisi).maybeSingle(),
      ])
    : [{ data: [] }, { data: null }];

  // Suivi du cycle (table « cycle » : si elle n'existe pas encore, la section reste vide sans erreur).
  const ilYA = new Date(Date.parse(`${aujourdhui}T00:00:00Z`) - 400 * 86400000).toISOString().slice(0, 10);
  const [{ data: cycleBrut }, { data: sexeBrut }, { data: energies }] = email
    ? await Promise.all([
        base.from("cycle").select("jour, regles, flux, symptomes").eq("email", email).gte("jour", ilYA),
        base.from("abonnes").select("sexe, duree_regles, duree_cycle").eq("email", email).maybeSingle(),
        base.from("journal").select("jour, energie_matin, energie_apres_midi, energie_soir").eq("email", email).gte("jour", ilYA),
      ])
    : [{ data: [] }, { data: null }, { data: [] }];
  const cycle = (cycleBrut ?? []) as { jour: string; regles: boolean; flux: number | null; symptomes: string[] | null }[];
  const reglages = (sexeBrut ?? null) as { sexe?: string; duree_regles?: number | null; duree_cycle?: number | null } | null;
  // Compte gratuit : on regarde aussi son sexe, pour ne pas montrer le cycle à un homme.
  const sexeMembre = !email && membre ? ((await base.from("abonnes").select("sexe").eq("email", membre).maybeSingle()).data?.sexe as string | undefined) : undefined;
  const afficherCycle = (reglages?.sexe ?? sexeMembre) !== "homme";
  const joursRegles = new Set(cycle.filter((c) => c.regles).map((c) => c.jour));
  const cycleDuJour = cycle.find((c) => c.jour === jourChoisi);
  const prevu = prevision(cycle, aujourdhui, reglages?.duree_cycle);

  // Lien avec l'énergie notée dans le journal : moyenne pendant les règles et les autres jours.
  const moyennes = { regles: [] as number[], autres: [] as number[] };
  for (const e of (energies ?? []) as Record<string, number | null | string>[]) {
    const v = [e.energie_matin, e.energie_apres_midi, e.energie_soir].map(Number).filter((x) => x >= 1 && x <= 5);
    if (!v.length) continue;
    (joursRegles.has(String(e.jour)) ? moyennes.regles : moyennes.autres).push(v.reduce((a, b) => a + b, 0) / v.length);
  }
  const moy = (l: number[]) => (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1).replace(".", ",");
  const frequents = SYMPTOMES.map((s) => ({ ...s, n: cycle.filter((c) => c.symptomes?.includes(s.id)).length }))
    .filter((s) => s.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 3);

  // Passages aux toilettes du jour (table « transit »).
  const { data: transitBrut } = email
    ? await base.from("transit").select("id, heure, forme, details, note").eq("email", email).eq("jour", jourChoisi).order("heure")
    : { data: [] };
  const passages = (transitBrut ?? []).map((l) => ({
    id: l.id as string,
    heure: String(l.heure).slice(0, 5),
    forme: (l.forme as number | null) ?? null,
    details: (l.details as string[] | null) ?? [],
    note: (l.note as string | null) ?? "",
  }));
  const transitEnAvant = pathologies.some((m) => MALADIES_INTESTIN.includes(m));

  const remplis = new Set((dansLAnnee ?? []).map((l: Record<string, unknown>) => chaine(l.jour)));
  const ligne = (duJour ?? null) as Record<string, unknown> | null;

  const valeurs = {
    sommeil_heures: chaine(ligne?.sommeil_heures),
    coucher: chaine(ligne?.coucher),
    energie_matin: chaine(ligne?.energie_matin),
    energie_apres_midi: chaine(ligne?.energie_apres_midi),
    ressenti_apres_midi: chaine(ligne?.ressenti_apres_midi),
    repas_collation: chaine(ligne?.repas_collation),
    heure_collation: chaine(ligne?.heure_collation),
    repas_matin: chaine(ligne?.repas_matin),
    heure_matin: chaine(ligne?.heure_matin),
    ressenti_matin: chaine(ligne?.ressenti_matin),
    repas_midi: chaine(ligne?.repas_midi),
    heure_midi: chaine(ligne?.heure_midi),
    ressenti_midi: chaine(ligne?.ressenti_midi),
    repas_soir: chaine(ligne?.repas_soir),
    heure_soir: chaine(ligne?.heure_soir),
    ressenti_soir: chaine(ligne?.ressenti_soir),
    gratitudes: chaine(ligne?.gratitudes),
    qualite_sommeil: chaine(ligne?.qualite_sommeil),
    reveil: chaine(ligne?.reveil),
    stress_niveau: chaine(ligne?.stress_niveau),
    stress_techniques: (ligne?.stress_techniques as string[] | null) ?? [],
    stress_autre: chaine(ligne?.stress_autre),
    moment_calme: ligne?.moment_calme === true ? "oui" : ligne?.moment_calme === false ? "non" : "",
    // Anciennes notes (avant la nouvelle présentation) : gardées dans « Mes notes de la journée ».
    note_du_soir: [chaine(ligne?.note_du_soir), chaine(ligne?.repas) && !chaine(ligne?.repas_matin) ? `Repas : ${chaine(ligne?.repas)}` : ""]
      .filter(Boolean)
      .join("\n"),
  };

  const dateLongue = new Date(`${jourChoisi}T12:00:00Z`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const estAujourdhui = jourChoisi === aujourdhui;
  const decaler = (j: string, n: number) => new Date(Date.parse(`${j}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
  const veille = decaler(jourChoisi, -1);
  const lendemain = decaler(jourChoisi, 1);

  return (
    <main className="mx-auto max-w-3xl px-6 pb-16 pt-10">
      {!abonne && <Bandeau />}
      <div className="mx-auto max-w-xl">
        <h1 className="font-titre text-3xl font-bold leading-tight">Mon journal de bord</h1>

        {!params.calendrier && (
        <nav aria-label="Changer de jour" className="mt-5 flex items-center justify-between gap-2">
          <Link prefetch={true}
            href={`/journal?jour=${veille}`}
            aria-label="Jour précédent"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-sauge/40 bg-white text-2xl text-sauge"
          >
            ‹
          </Link>
          <div className="text-center">
            <p className="font-titre text-xl font-semibold leading-tight text-sauge">{estAujourdhui ? "Aujourd’hui" : dateLongue.charAt(0).toUpperCase() + dateLongue.slice(1)}</p>
            {estAujourdhui && <p className="text-sm text-brun/70">{dateLongue.charAt(0).toUpperCase() + dateLongue.slice(1)}</p>}
          </div>
          {estAujourdhui ? (
            <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brun/10 text-2xl text-brun/20">
              ›
            </span>
          ) : (
            <Link prefetch={true}
              href={`/journal?jour=${lendemain}`}
              aria-label="Jour suivant"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-sauge/40 bg-white text-2xl text-sauge"
            >
              ›
            </Link>
          )}
        </nav>
        )}
        <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-semibold">
          <Link prefetch={true}  href={params.calendrier ? `/journal?jour=${jourChoisi}` : `/journal?jour=${jourChoisi}&calendrier=1`} className="text-sauge underline">
            {params.calendrier ? "← Retour à ma journée" : "Ouvrir le calendrier"}
          </Link>
          {!estAujourdhui && !params.calendrier && (
            <Link prefetch={true}  href="/journal" className="text-terracotta underline">
              Revenir à aujourd’hui
            </Link>
          )}
        </div>
      </div>

      {params.calendrier && email && <Recherche />}

      {params.calendrier && (
      <section id="calendrier" aria-label="Calendrier de l’année" className="mt-6 scroll-mt-4 rounded-2xl border border-sauge/30 bg-white p-4">
        <div className="flex items-center justify-between">
          {annee > ANNEE_MIN ? (
            <Link prefetch={true}
              href={`/journal?annee=${annee - 1}&jour=${jourChoisi}&calendrier=1`}
              aria-label="Année précédente"
              className="rounded-full px-4 py-2 text-xl text-sauge"
            >
              ←
            </Link>
          ) : (
            <span className="px-4 py-2 text-xl text-brun/20">←</span>
          )}
          <p className="font-titre text-2xl font-semibold">{annee}</p>
          {annee < ANNEE_MAX ? (
            <Link prefetch={true}
              href={`/journal?annee=${annee + 1}&jour=${jourChoisi}&calendrier=1`}
              aria-label="Année suivante"
              className="rounded-full px-4 py-2 text-xl text-sauge"
            >
              →
            </Link>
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
                    } ${joursRegles.has(cle) ? "underline decoration-[#b4325a] decoration-[3px] underline-offset-2" : ""}`;
                    return futur ? (
                      <div key={cle} className={classes}>
                        {n}
                      </div>
                    ) : (
                      // Les 14 derniers jours et les jours déjà remplis sont préparés à l'avance : ils s'ouvrent tout de suite.
                      <Link prefetch={recents.has(cle) || rempli ? true : false} key={cle} data-jour={cle} href={`/journal?annee=${annee}&jour=${cle}`} className={classes}>
                        {n}
                      </Link>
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
          {afficherCycle && (
            <span>
              <span className="mr-1.5 inline-block h-[3px] w-4 bg-[#b4325a] align-middle" />
              menstruations
            </span>
          )}
        </p>
      </section>
      )}

      {!params.calendrier && (
      <div className="mx-auto max-w-xl">
        <Verrou actif={!abonne}>
          <FormulaireJournal key={jourChoisi} jour={jourChoisi} valeurs={valeurs} />
        </Verrou>

        {email && passages.length > 0 && (
          <section className="mt-10">
            <h2 className="font-titre text-2xl font-semibold text-sauge">Mon transit</h2>
            <ul className="mt-2">
              {passages.map((x) => (
                <li key={x.id} className="border-t border-[#e9e2d6]">
                  <Link prefetch={false} href={`/journal/transit?jour=${jourChoisi}&id=${x.id}`} className="block py-3 text-base">
                    <span className="font-semibold text-sauge">{x.heure}</span> · {resumePassage(x)}
                    {x.note && <span className="block text-sm text-brun/70">{x.note}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {email && (
          // Bouton fixe au-dessus du menu : vert pour les maladies de l'intestin, discret pour les autres.
          <Link
            prefetch={true}
            href={`/journal/transit?jour=${jourChoisi}`}
            style={{ bottom: "calc(76px + env(safe-area-inset-bottom))" }}
            className={`fixed left-1/2 z-40 flex h-12 -translate-x-1/2 items-center gap-2 whitespace-nowrap px-6 text-base ${
              transitEnAvant
                ? "rounded-full bg-sauge font-semibold text-white shadow-[0_3px_12px_rgba(0,0,0,0.2)]"
                : "rounded-[10px] border border-black/15 bg-white/55 font-medium text-brun shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
            }`}
          >
            + Suivre mon transit
          </Link>
        )}

        {afficherCycle && (
          <section className="mt-12 rounded-2xl border border-sauge/30 bg-white px-5 py-5">
            <h2 className="font-titre text-2xl font-semibold text-sauge">Mon cycle</h2>
            {prevu ? (
              <p className="mt-2 leading-relaxed">
                Tes prochaines menstruations sont prévues vers le{" "}
                <strong>
                  {new Date(`${prevu.prochain}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" })}
                </strong>
                {prevu.dans > 0 ? ` (dans ${prevu.dans} jour${prevu.dans > 1 ? "s" : ""})` : " (aujourd’hui)"}.{" "}
                {prevu.habituel
                  ? `Estimation sur ton cycle habituel de ${prevu.moyenne} jours.`
                  : prevu.estimee
                  ? "Estimation sur un cycle de 28 jours : elle deviendra plus juste après quelques cycles notés."
                  : `Ton cycle dure en moyenne ${prevu.moyenne} jours.`}
              </p>
            ) : (
              <p className="mt-2 leading-relaxed text-brun/80">
                Note tes jours de menstruations : après quelques cycles, je pourrai prévoir les prochaines et te montrer ce qui
                change dans ton énergie.
              </p>
            )}

            {(moyennes.regles.length >= 3 && moyennes.autres.length >= 3) || frequents.length > 0 ? (
              <div className="mt-4 rounded-xl bg-creme px-4 py-3 text-sm leading-relaxed">
                <p className="font-semibold">Ce que montrent tes notes</p>
                {moyennes.regles.length >= 3 && moyennes.autres.length >= 3 && (
                  <p className="mt-1">
                    Ton énergie moyenne est de {moy(moyennes.regles)}/5 pendant tes menstruations, contre {moy(moyennes.autres)}/5 les
                    autres jours.
                  </p>
                )}
                {frequents.length > 0 && <p className="mt-1">Ce qui revient le plus : {frequents.map((f) => f.label.toLowerCase()).join(", ")}.</p>}
                <p className="mt-1 text-brun/70">
                  Compare avec ce que tu as mangé ces jours-là dans ton journal : certaines remarquent par exemple plus de
                  ballonnements ou d&rsquo;envies de sucre en fin de cycle.
                </p>
              </div>
            ) : null}

            <Verrou actif={!abonne}>
              <form action={enregistrerDurees} className="mt-4 rounded-xl bg-creme px-4 py-3">
                <p className="text-sm font-semibold">Ton cycle habituel</p>
                <div className="mt-2 flex flex-wrap items-end gap-3 text-sm">
                  <label>
                    Durée des menstruations
                    <span className="mt-1 flex items-center gap-1">
                      <input name="duree_regles" inputMode="numeric" defaultValue={reglages?.duree_regles ?? ""} placeholder="5" className="w-16 rounded-lg border border-sauge/40 bg-white px-2 py-2 text-base" /> jours
                    </span>
                  </label>
                  <label>
                    Durée du cycle
                    <span className="mt-1 flex items-center gap-1">
                      <input name="duree_cycle" inputMode="numeric" defaultValue={reglages?.duree_cycle ?? ""} placeholder="28" className="w-16 rounded-lg border border-sauge/40 bg-white px-2 py-2 text-base" /> jours
                    </span>
                  </label>
                  <button type="submit" className="rounded-lg border border-sauge px-3 py-2 font-semibold text-sauge">
                    Enregistrer
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-brun/70">
                  Quand tu coches le premier jour de tes menstruations, je coche aussi les jours suivants selon cette durée.
                </p>
              </form>
              <Cycle
                key={`cycle-${jourChoisi}`}
                jour={jourChoisi}
                regles={!!cycleDuJour?.regles}
                flux={cycleDuJour?.flux ?? null}
                symptomes={cycleDuJour?.symptomes ?? []}
              />
            </Verrou>
            <p className="mt-4 text-sm leading-relaxed text-brun/70">
              Cette prévision est indicative : elle ne sert pas de contraception. Des menstruations très douloureuses, très
              abondantes ou qui s&rsquo;arrêtent sans raison méritent d&rsquo;en parler à ton médecin.
            </p>
          </section>
        )}

        <p className="mt-10">
          <a href="/espace" className="text-sauge underline">
            Retour à mon plan
          </a>
        </p>
        <p className="mt-6 text-sm leading-relaxed text-brun/70">Ce contenu ne remplace pas le suivi de ton médecin.</p>
      </div>
      )}
    </main>
  );
}
