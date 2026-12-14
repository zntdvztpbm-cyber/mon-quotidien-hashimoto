import Link from "next/link";
import { membreConnecte } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import { NIVEAUX } from "@/lib/besoins";
import { regimes, phasesHashimoto, maladiesChoix, gGenes, besoins, EQUIPEMENTS } from "../app/donnees";
import { changerMotDePasse, enregistrerInfos, enregistrerMesures, enregistrerSituation, enregistrerVisibilite } from "./actions";
import PhotoProfil from "./PhotoProfil";
import CaseSuivi from "./CaseSuivi";

export const metadata = { title: "Mon profil – Alliée" };

const MESSAGES: Record<string, string> = {
  accord: "Coche la case d’accord pour que je puisse enregistrer ces informations.",
  infos: "Vérifie ton prénom et ta date de naissance (18 ans ou plus).",
  situation: "Coche au moins une situation.",
  ville: "Je n’ai pas trouvé cette ville. Écris son nom, par exemple Montpellier.",
  mesures: "Vérifie que tout est rempli : ta taille en centimètres, ton poids en kilos et ton activité.",
  mdp: "Ton mot de passe doit faire au moins 8 caractères.",
  confirmation: "Les deux mots de passe ne sont pas identiques.",
  enregistrement: "L’enregistrement n’a pas fonctionné. Réessaie dans un instant.",
};

const TITRES: Record<string, string> = {
  identite: "Ma photo et mon pseudo",
  infos: "Mes informations personnelles",
  motdepasse: "Mon mot de passe",
  situation: "Ma situation et mes régimes",
  mesures: "Mes mesures et mon activité",
  visibilite: "Ma visibilité sur la Map",
};

const champ = "mt-2 block w-full rounded-2xl border border-sauge/40 bg-white px-5 py-4 text-lg";

export default async function Profil({ searchParams }: { searchParams: Promise<{ erreur?: string; section?: string }> }) {
  const { email, statut } = await membreConnecte();
  const { erreur, section: demandee } = await searchParams;
  const section = demandee && TITRES[demandee] ? demandee : "mesures";

  const { data } = await clientAdmin()
    .from("abonnes")
    .select("pathologies, sexe, taille_cm, poids_kg, nap, regimes, prend_collation, equipements_absents, grossesse, allaitement, phase_thyroide, pseudo, photo, prenom, date_naissance, genes, besoins, visible, ville, montrer_maladies, montrer_regimes, suivre_position")
    .eq("email", email)
    .maybeSingle();
  const p = data ?? null;
  const maladiesActuelles: string[] = (p?.pathologies as string[] | null)?.length ? (p!.pathologies as string[]) : [];
  const regimesActuels: string[] = (p?.regimes as string[] | null) ?? [];

  return (
    <main className="etroit mx-auto max-w-xl px-6 pb-16 pt-10">
      <Link prefetch={true} href="/compte" className="text-sm font-semibold text-sauge underline">
        ← Retour à mon compte
      </Link>
      <h1 className="mt-4 font-titre text-3xl font-bold leading-tight">{TITRES[section]}</h1>

      {erreur && MESSAGES[erreur] && (
        <p role="alert" className="mt-4 rounded-2xl border border-terracotta px-5 py-4 text-lg text-terracotta">
          {MESSAGES[erreur]}
        </p>
      )}

      {section === "identite" && <PhotoProfil photo={(p?.photo as string | null) ?? null} pseudo={(p?.pseudo as string | null) ?? ""} />}

      {section === "visibilite" &&
        (statut !== "actif" ? (
          <div className="mt-6 rounded-2xl border border-sauge/30 bg-white px-5 py-5 leading-relaxed">
            <p>Se rendre visible et écrire aux autres membres fait partie de l’accès complet.</p>
            <Link prefetch={true} href="/plan" className="mt-4 inline-block rounded-full bg-terracotta px-6 py-3 font-semibold text-white">
              Passer à l’accès complet
            </Link>
          </div>
        ) : (
          <form action={enregistrerVisibilite} className="mt-6 space-y-6">
            <p className="leading-relaxed text-brun/80">
              Les membres visibles apparaissent dans la bulle de leur ville sur la Map, et les autres membres peuvent leur écrire. Seuls ton pseudo, ta photo et ta
              ville sont montrés, jamais ton adresse, ton prénom, ton âge ni ton e-mail.
            </p>
            <label className="flex items-start gap-3 rounded-2xl border border-sauge/30 bg-white px-5 py-4 text-lg has-[:checked]:border-sauge has-[:checked]:bg-sauge/10">
              <input type="checkbox" name="visible" value="oui" defaultChecked={!!p?.visible} className="mt-1.5 h-5 w-5 accent-[#4f6b57]" />
              <span>
                <span className="font-semibold">Me rendre visible</span>
                <span className="block text-base text-brun/70">Tu peux le désactiver à tout moment.</span>
              </span>
            </label>
            <CaseSuivi actif={!!p?.suivre_position} />
            <label className="block text-lg font-semibold">
              Ma ville
              <input name="ville" autoComplete="address-level2" maxLength={80} defaultValue={(p?.ville as string | null) ?? ""} placeholder="Ex. : Montpellier" className={champ} />
            </label>
            <fieldset className="space-y-3">
              <legend className="text-lg font-semibold">Ce que je montre aussi</legend>
              <label className="flex items-center gap-3 rounded-2xl border border-sauge/30 bg-white px-5 py-4 text-lg has-[:checked]:border-sauge has-[:checked]:bg-sauge/10">
                <input type="checkbox" name="maladies" value="oui" defaultChecked={!!p?.montrer_maladies} className="h-5 w-5 accent-[#4f6b57]" />
                Mes maladies
              </label>
              <label className="flex items-center gap-3 rounded-2xl border border-sauge/30 bg-white px-5 py-4 text-lg has-[:checked]:border-sauge has-[:checked]:bg-sauge/10">
                <input type="checkbox" name="regimes" value="oui" defaultChecked={!!p?.montrer_regimes} className="h-5 w-5 accent-[#4f6b57]" />
                Mes régimes
              </label>
            </fieldset>
            <button type="submit" className="block w-full rounded-full bg-sauge px-6 py-4 text-lg font-semibold text-white">
              Enregistrer
            </button>
          </form>
        ))}

      {section === "infos" && (
      <form action={enregistrerInfos} className="mt-6 space-y-6">
        <label className="block text-lg font-semibold">
          Prénom
          <input name="prenom" autoComplete="given-name" maxLength={40} defaultValue={(p?.prenom as string | null) ?? ""} required className={champ} />
        </label>
        <label className="block text-lg font-semibold">
          Date de naissance
          <input type="date" name="naissance" autoComplete="bday" defaultValue={(p?.date_naissance as string | null) ?? ""} required className={champ} />
        </label>
        <p className="text-sm text-brun/70">Ton adresse e-mail de connexion : {email}</p>
        <button type="submit" className="block w-full rounded-full bg-sauge px-6 py-4 text-lg font-semibold text-white">
          Enregistrer
        </button>
      </form>
      )}

      {section === "motdepasse" && (
      <form action={changerMotDePasse} className="mt-6 space-y-6">
        <label className="block text-lg font-semibold">
          Nouveau mot de passe (8 caractères minimum)
          <input type="password" name="motdepasse" autoComplete="new-password" minLength={8} required className={champ} />
        </label>
        <label className="block text-lg font-semibold">
          Confirmation du mot de passe
          <input type="password" name="confirmation" autoComplete="new-password" minLength={8} required className={champ} />
        </label>
        <button type="submit" className="block w-full rounded-full bg-sauge px-6 py-4 text-lg font-semibold text-white">
          Enregistrer
        </button>
      </form>
      )}

      {section === "situation" && (
      <form action={enregistrerSituation} className="mt-6 space-y-6">
        <fieldset>
          <legend className="text-lg font-semibold">Ta situation</legend>
          <p className="text-sm text-brun/70">Tu peux en cocher plusieurs : tu verras les contenus qui te concernent.</p>
          <div className="mt-2 flex flex-col gap-2">
          {/* La question s'ouvre juste sous Hashimoto (ou sous Basedow si seul Basedow est coché). */}
          <style>{`.bloc-thyroide{display:none;order:2}form:has(input[name=maladie][value=hashimoto]:checked) .bloc-thyroide,form:has(input[name=maladie][value=basedow]:checked) .bloc-thyroide{display:block}form:has(input[name=maladie][value=hashimoto]:not(:checked)) .bloc-thyroide{order:4}`}</style>
            {maladiesChoix.filter((m) => p?.sexe !== "homme" || m.id !== "sopk").map((m, i) => (
              <label key={m.id} style={{ order: i * 2 + 1 }} className="flex cursor-pointer items-center gap-4 rounded-2xl border border-sauge/40 bg-white px-5 py-3 text-lg">
                <input type="checkbox" name="maladie" value={m.id} defaultChecked={maladiesActuelles.includes(m.id)} className="h-5 w-5 accent-sauge" />
                {m.label}
              </label>
            ))}
            <label className="bloc-thyroide ml-4 rounded-2xl border-l-4 border-sauge bg-white px-5 py-4 text-lg font-semibold">
              Où en est ta thyroïde en ce moment ?
              <select name="phase" defaultValue={p?.phase_thyroide ?? "inconnu"} className={champ}>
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
          <p className="text-sm text-brun/70">Tu peux en cocher plusieurs : tes recettes respecteront tous tes choix.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {regimes.map((r) => (
              <label key={r.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-sauge/40 bg-white px-4 py-2">
                <input type="checkbox" name="regime" value={r.id} defaultChecked={regimesActuels.includes(r.id)} className="h-5 w-5 accent-sauge" />
                {r.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-lg font-semibold">Qu&rsquo;est-ce qui te pèse le plus au quotidien ?</legend>
          <p className="text-sm text-brun/70">Tu retrouves leurs explications dans « Le savais-tu ? ».</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {gGenes.filter((g) => p?.sexe !== "homme" || g.id !== "cycle").map((g) => (
              <label key={g.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-sauge/40 bg-white px-4 py-2">
                <input type="checkbox" name="gene" value={g.id} defaultChecked={((p?.genes as string[] | null) ?? []).includes(g.id)} className="h-5 w-5 accent-sauge" />
                {g.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-lg font-semibold">De quoi aurais-tu le plus besoin ?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {besoins.filter((x) => p?.sexe !== "homme" || x.id !== "cycle").map((x) => (
              <label key={x.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-sauge/40 bg-white px-4 py-2">
                <input type="checkbox" name="besoin" value={x.id} defaultChecked={((p?.besoins as string[] | null) ?? []).includes(x.id)} className="h-5 w-5 accent-sauge" />
                {x.label}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-start gap-4 rounded-2xl bg-sauge/10 px-5 py-4">
          <input type="checkbox" name="accord" value="oui" required className="mt-1 h-5 w-5 accent-sauge" />
          <span className="leading-relaxed">
            J’accepte qu’Alliée enregistre ces informations pour personnaliser mon plan. Je peux les modifier ou
            demander leur suppression à tout moment.
          </span>
        </label>
        <button type="submit" className="block w-full rounded-full bg-sauge px-6 py-4 text-lg font-semibold text-white">
          Enregistrer
        </button>
      </form>
      )}

      {section === "mesures" && (
      <>
      <form action={enregistrerMesures} className="mt-6 space-y-6">
        <fieldset>
          <legend className="text-lg font-semibold">Sexe</legend>
          <p className="text-sm text-brun/70">La formule de calcul n’est pas la même pour les femmes et les hommes.</p>
          <div className="mt-2 flex gap-3">
            {[
              ["femme", "Femme"],
              ["homme", "Homme"],
            ].map(([v, l]) => (
              <label key={v} className="flex flex-1 cursor-pointer items-center gap-3 rounded-2xl border border-sauge/40 bg-white px-5 py-4 text-lg">
                <input type="radio" name="sexe" value={v} defaultChecked={p?.sexe === v} required className="h-5 w-5 accent-sauge" />
                {l}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block text-lg font-semibold">
          Taille (en cm)
          <input name="taille_cm" inputMode="numeric" placeholder="165" defaultValue={p?.taille_cm ?? ""} required className={champ} />
        </label>
        <label className="block text-lg font-semibold">
          Poids (en kg)
          <input name="poids_kg" inputMode="decimal" placeholder="62" defaultValue={p?.poids_kg ?? ""} required className={champ} />
        </label>

        <fieldset>
          <legend className="text-lg font-semibold">Ton activité au quotidien, sans compter le sport</legend>
          <p className="text-sm text-brun/70">Tes séances de sport s’ajoutent chaque jour dans « Mes séances », sur ton plan.</p>
          <div className="mt-2 space-y-3">
            {NIVEAUX.map((n) => (
              <label key={n.valeur} className="flex cursor-pointer items-start gap-4 rounded-2xl border border-sauge/40 bg-white px-5 py-4">
                <input type="radio" name="nap" value={n.valeur} defaultChecked={Number(p?.nap) === n.valeur} required className="mt-1 h-5 w-5 accent-sauge" />
                <span>
                  <span className="block text-lg">{n.label}</span>
                  <span className="block text-sm text-brun/70">{n.aide}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-lg font-semibold">Tes repas</legend>
          <label className="mt-2 flex cursor-pointer items-start gap-4 rounded-2xl border border-sauge/40 bg-white px-5 py-4">
            <input type="checkbox" name="prend_collation" value="oui" defaultChecked={p?.prend_collation !== false} className="mt-1 h-5 w-5 accent-sauge" />
            <span>
              <span className="block text-lg">Je prends une collation dans la journée</span>
              <span className="block text-sm text-brun/70">Sans collation, tes besoins se répartissent entre le petit-déjeuner, le déjeuner et le dîner, et les recettes de collation passent au petit-déjeuner.</span>
            </span>
          </label>
        </fieldset>

        <fieldset>
          <legend className="text-lg font-semibold">Ton équipement de cuisine</legend>
          <p className="text-sm text-brun/70">Coche ce que tu as : je ne te propose pas de recette qui demande un appareil que tu n&rsquo;as pas.</p>
          <div className="mt-2 space-y-2">
            {EQUIPEMENTS.map((e) => (
              <label key={e.id} className="flex cursor-pointer items-center gap-4 rounded-2xl border border-sauge/40 bg-white px-5 py-4">
                <input type="checkbox" name="equipements" value={e.id} defaultChecked={!((p?.equipements_absents as string[] | null) ?? []).includes(e.id)} className="h-5 w-5 accent-sauge" />
                <span className="text-lg">{e.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-lg font-semibold">Grossesse et allaitement</legend>
          <p className="text-sm text-brun/70">Tes besoins augmentent : je les recalcule. Tu peux changer ces réponses à tout moment.</p>
          <label className="mt-2 block">
            <span className="sr-only">Grossesse</span>
            <select name="grossesse" defaultValue={p?.grossesse ? String(p.grossesse) : ""} className={champ}>
              <option value="">Je ne suis pas enceinte</option>
              <option value="1">Enceinte, 1er trimestre</option>
              <option value="2">Enceinte, 2e trimestre</option>
              <option value="3">Enceinte, 3e trimestre</option>
            </select>
          </label>
          <label className="mt-3 flex cursor-pointer items-start gap-4 rounded-2xl border border-sauge/40 bg-white px-5 py-4">
            <input type="checkbox" name="allaitement" value="oui" defaultChecked={!!p?.allaitement} className="mt-1 h-5 w-5 accent-sauge" />
            <span className="text-lg">J’allaite</span>
          </label>
        </fieldset>

        <label className="flex cursor-pointer items-start gap-4 rounded-2xl bg-sauge/10 px-5 py-4">
          <input type="checkbox" name="accord" value="oui" required className="mt-1 h-5 w-5 accent-sauge" />
          <span className="leading-relaxed">
            J’accepte qu’Alliée enregistre ces informations pour personnaliser mon plan. Je peux les modifier ou
            demander leur suppression à tout moment.
          </span>
        </label>
        <button type="submit" className="block w-full rounded-full bg-sauge px-6 py-4 text-lg font-semibold text-white">
          Enregistrer
        </button>
      </form>
      <p className="mt-10 text-sm leading-relaxed text-brun/70">
        Ce calcul est une estimation. Pendant une grossesse ou l’allaitement, j’ajoute les besoins estimés par l’autorité
        européenne de sécurité des aliments (EFSA) ; avec un cancer, je ne descends jamais sous 25 kcal par kilo, comme le
        conseillent les recommandations européennes (ESPEN). Pendant une poussée ou une perte de poids involontaire, tes
        besoins peuvent être plus élevés : suis les conseils de ton équipe soignante ou d’un diététicien.
      </p>
      </>
      )}
    </main>
  );
}
