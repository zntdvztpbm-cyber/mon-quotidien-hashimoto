import Link from "next/link";
import { lecteur } from "@/lib/acces";
import { appliquerParcours, chargerBesoins } from "@/lib/profil";
import Verrou, { Bandeau } from "../Verrou";
import { ACTIVITES, INTENSITES } from "@/lib/besoins";
import { ajouterActivite, retirerActivite } from "./actions";
import Hydratation from "../recettes/Hydratation";
import { clientAdmin } from "@/lib/supabase";
import Avatar from "../Avatar";
import { nonLus } from "@/lib/membres";

const REPAS = [
  { label: "Petit-déjeuner", part: 0.25 },
  { label: "Déjeuner", part: 0.35 },
  { label: "Collation", part: 0.1 },
  { label: "Dîner", part: 0.3 },
];

function arrondi(n: number) {
  return Math.round(n / 10) * 10;
}

export default async function Espace({ searchParams }: { searchParams: Promise<{ profil?: string }> }) {
  const { email, abonne, pathologies, membre } = await lecteur();
  if (email) await appliquerParcours(email);
  const { quotidien, sport, total, activites, minutesSport, profil } = await chargerBesoins(membre, pathologies);

  // Hydratation : environ 1,6 L de boissons par jour pour une femme, 2 L pour un homme (EFSA : 2 L et 2,5 L d'eau au total,
  // dont environ 20 % apportés par les aliments), plus environ 0,5 L par heure de séance du jour.
  const jourParis = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());
  const { data: eau } = email
    ? await clientAdmin().from("hydratation").select("ml").eq("email", email).eq("jour", jourParis).maybeSingle()
    : { data: null };
  const eauBue = Number(eau?.ml) || 0;
  const objectifEau = Math.round(((profil.sexe === "homme" ? 2000 : 1600) + (minutesSport / 60) * 500) / 100) * 100;
  const { profil: profilOk } = await searchParams;
  const { data: id } = membre ? await clientAdmin().from("abonnes").select("pseudo, photo").eq("email", membre).maybeSingle() : { data: null };
  const messagesNonLus = abonne ? await nonLus(membre) : 0;
  const identite = id ? { pseudo: (id.pseudo as string | null) ?? "", photo: (id.photo as string | null) ?? null } : null;

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      {!abonne && <Bandeau />}

      <div className="flex items-center gap-4">
        {membre && (
          <Link prefetch={true} href="/compte" aria-label="Mon compte" className="shrink-0">
            <Avatar photo={identite?.photo ?? null} pseudo={identite?.pseudo ?? ""} />
          </Link>
        )}
        <h1 className="font-titre text-3xl font-bold leading-tight">Mon plan</h1>
        {abonne && (
          <Link prefetch={true} href="/messages" aria-label={messagesNonLus ? `Messages, ${messagesNonLus} non lus` : "Messages"} className="relative ml-auto shrink-0 p-1 text-sauge">
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3.5 6.5 8.5 7 8.5-7" />
            </svg>
            {messagesNonLus > 0 && (
              <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-terracotta px-1.5 text-center text-xs font-bold leading-5 text-white">
                {messagesNonLus > 9 ? "9+" : messagesNonLus}
              </span>
            )}
          </Link>
        )}
        {!membre && (
          <Link prefetch={true} href="/connexion" className="ml-auto text-sm text-sauge underline">
            Me connecter
          </Link>
        )}
      </div>

      {profilOk && (
        <p role="status" className="mt-4 rounded-2xl bg-sauge/15 px-5 py-4 text-lg">
          Ton profil est enregistré.
        </p>
      )}

      <section className="mt-6 rounded-2xl border border-sauge/30 bg-white px-5 py-5">
        <h2 className="font-titre text-xl font-semibold text-sauge">Mes besoins du jour</h2>
        {total && quotidien ? (
          <>
            <p className="mt-2 font-titre text-4xl font-bold">
              {arrondi(total)} <span className="text-xl font-semibold">kcal</span>
            </p>
            <p className="mt-1 leading-relaxed text-brun/80">
              {arrondi(quotidien)} kcal pour ta journée
              {sport > 0 ? ` + ${sport} kcal pour tes séances du jour` : ""}. C&rsquo;est une estimation pour garder ton
              poids stable, pas un objectif à atteindre au gramme près.
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {REPAS.map((r) => (
                <li key={r.label} className="rounded-xl bg-creme px-3 py-2">
                  <span className="block font-semibold">{r.label}</span>~ {arrondi(total * r.part)} kcal
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p className="mt-2 leading-relaxed">
              Renseigne ta taille, ton poids, ton âge et ton activité : je calcule ce dont ton corps a besoin chaque jour
              et j&rsquo;adapte les quantités des recettes à toi.
            </p>
            <Verrou actif={!abonne}>
              <Link prefetch={true} href="/profil?section=mesures" className="mt-4 block rounded-full bg-sauge px-6 py-4 text-center text-lg font-semibold text-white">
                Compléter mon profil
              </Link>
            </Verrou>
          </>
        )}
      </section>

      <section className="mt-6 rounded-2xl border border-sauge/30 bg-white px-5 py-5">
        <h2 className="font-titre text-xl font-semibold text-sauge">Mes séances</h2>
        {activites.length === 0 ? (
          <p className="mt-3 text-center text-brun/60">Aucune séance aujourd&rsquo;hui</p>
        ) : (
          <ul className="mt-2 divide-y divide-sauge/20">
            {activites.map((x) => {
              const [type, int, nom] = String(x.type).split("|");
              const act = ACTIVITES.find((a) => a.id === type);
              const intensite = INTENSITES.find((i) => i.id === int);
              return (
                <li key={x.id} className="flex items-center justify-between gap-3 py-3">
                  <span>
                    <span className="block font-semibold">{type === "autre" && nom ? nom : (act?.label ?? type)}</span>
                    <span className="text-sm text-brun/70">
                      {x.minutes} min{intensite ? `, ${intensite.label.toLowerCase()}` : ""} · {x.kcal} kcal
                    </span>
                  </span>
                  <form action={retirerActivite}>
                    <input type="hidden" name="id" value={x.id} />
                    <button type="submit" className="text-sm text-sauge underline">
                      Retirer
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
        <Verrou actif={!abonne}>
          <details key={`ajout-${activites.length}`} className="mt-4 rounded-2xl bg-creme">
            <summary className="flex cursor-pointer list-none items-center justify-center gap-2 rounded-2xl px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
              <span aria-hidden="true" className="text-xl leading-none">+</span> Ajouter une séance / activité
            </summary>
            <form action={ajouterActivite} className="space-y-4 px-5 pb-5">
              {/* Le champ « Laquelle ? » n'apparaît que pour « Autre activité ». */}
              <style>{`.activite-libre{display:none}form:has(option[value=autre]:checked) .activite-libre{display:block}`}</style>
              <label className="block font-semibold">
                Activité
                <select name="type" required className="mt-2 block w-full rounded-xl border border-sauge/40 bg-white px-3 py-3 text-base">
                  {ACTIVITES.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="activite-libre block font-semibold">
                Laquelle ?
                <input name="nom" maxLength={40} placeholder="Ex. : paddle, escalade, tennis…" className="mt-2 block w-full rounded-xl border border-sauge/40 bg-white px-3 py-3 text-base" />
              </label>
              <label className="block font-semibold">
                Durée (en minutes)
                <input name="minutes" inputMode="numeric" placeholder="45" required className="mt-2 block w-full rounded-xl border border-sauge/40 bg-white px-3 py-3 text-base" />
              </label>
              <fieldset>
                <legend className="font-semibold">Niveau</legend>
                <div className="mt-2 flex gap-2">
                  {INTENSITES.map((i) => (
                    <label key={i.id} className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sauge/40 bg-white px-1 py-3 text-sm">
                      <input type="radio" name="intensite" value={i.id} defaultChecked={i.id === "moderee"} className="h-4 w-4 accent-sauge" />
                      {i.label}
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-brun/70">
                  Débutant : rythme tranquille, tu peux parler facilement. Intermédiaire : tu parles, mais tu es essoufflée. Confirmé : rythme soutenu, difficile de parler.
                </p>
              </fieldset>
              <button type="submit" className="block w-full rounded-full bg-sauge px-6 py-4 text-lg font-semibold text-white">
                Ajouter
              </button>
            </form>
          </details>
        </Verrou>
      </section>

      <div className="mt-6">
        <Verrou actif={!abonne}>
          <Hydratation initial={eauBue} objectif={objectifEau} actif={abonne} />
        </Verrou>
        <p className="mt-2 text-xs leading-relaxed text-brun/70">
          Objectif estimé d&rsquo;après les repères européens (EFSA), en tenant compte de tes séances du jour. Si ton médecin
          t&rsquo;a demandé de limiter ce que tu bois, suis ses consignes.
        </p>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-brun/70">
        Ce contenu ne remplace pas le suivi de ton médecin. Les besoins sont estimés avec la formule de Black et al. :
        pendant une grossesse, une poussée ou un cancer, demande conseil à ton équipe soignante.
      </p>
    </main>
  );
}
