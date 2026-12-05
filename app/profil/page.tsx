import { abonneConnecte } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import { ACTIVITES, NIVEAUX } from "@/lib/besoins";
import { regimes, phasesHashimoto, maladiesChoix } from "../app/donnees";
import { enregistrerProfil } from "./actions";

export const metadata = { title: "Mon profil – Alliée" };

const MESSAGES: Record<string, string> = {
  accord: "Coche la case d’accord pour que je puisse enregistrer ces informations.",
  champs: "Vérifie que tout est rempli : ton année de naissance (18 ans ou plus), ta taille en centimètres, ton poids en kilos, ton activité et au moins une situation.",
  enregistrement: "L’enregistrement n’a pas fonctionné. Réessaie dans un instant.",
};

const champ = "mt-2 block w-full rounded-2xl border border-sauge/40 bg-white px-5 py-4 text-lg";

export default async function Profil({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { email } = await abonneConnecte();
  const { erreur } = await searchParams;

  const { data } = await clientAdmin()
    .from("abonnes")
    .select("pathologies, sexe, annee_naissance, taille_cm, poids_kg, nap, regimes, phase_thyroide, sport_type, sport_seances, sport_minutes")
    .eq("email", email)
    .maybeSingle();
  const p = data ?? null;
  const maladiesActuelles: string[] = (p?.pathologies as string[] | null)?.length ? (p!.pathologies as string[]) : [];
  const regimesActuels: string[] = (p?.regimes as string[] | null) ?? [];

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      <a href="/espace" className="text-sm font-semibold text-sauge underline">
        ← Retour à mon plan
      </a>
      <h1 className="mt-4 font-titre text-3xl font-bold leading-tight">Mon profil</h1>
      <p className="mt-3 text-lg leading-relaxed">
        Ces informations servent à estimer ce dont ton corps a besoin chaque jour, à adapter les quantités des
        recettes et à te montrer les contenus qui concernent ta situation.
      </p>

      {erreur && MESSAGES[erreur] && (
        <p role="alert" className="mt-4 rounded-2xl border border-terracotta px-5 py-4 text-lg text-terracotta">
          {MESSAGES[erreur]}
        </p>
      )}

      <form action={enregistrerProfil} className="mt-6 space-y-6">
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
          Année de naissance
          <input name="annee_naissance" inputMode="numeric" pattern="[0-9]{4}" placeholder="1992" defaultValue={p?.annee_naissance ?? ""} required className={champ} />
        </label>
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
          <p className="text-sm text-brun/70">Ton sport s’indique juste en dessous.</p>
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
          <legend className="text-lg font-semibold">Ton sport</legend>
          <p className="text-sm text-brun/70">Le sport que tu pratiques en général. Laisse « Pas de sport » si tu n’en fais pas.</p>
          <select name="sport_type" defaultValue={p?.sport_type ?? ""} className={champ}>
            <option value="">Pas de sport</option>
            {ACTIVITES.filter((a) => a.id !== "menage").map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
          <div className="mt-3 flex gap-3">
            <label className="flex-1 text-base font-semibold">
              Séances par semaine
              <input name="sport_seances" inputMode="numeric" placeholder="2" defaultValue={p?.sport_seances ?? ""} className={champ} />
            </label>
            <label className="flex-1 text-base font-semibold">
              Minutes par séance
              <input name="sport_minutes" inputMode="numeric" placeholder="45" defaultValue={p?.sport_minutes ?? ""} className={champ} />
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-lg font-semibold">Ta situation</legend>
          <p className="text-sm text-brun/70">Tu peux en cocher plusieurs : tu verras les contenus qui te concernent.</p>
          <div className="mt-2 space-y-2">
            {maladiesChoix.map((m) => (
              <label key={m.id} className="flex cursor-pointer items-center gap-4 rounded-2xl border border-sauge/40 bg-white px-5 py-3 text-lg">
                <input type="checkbox" name="maladie" value={m.id} defaultChecked={maladiesActuelles.includes(m.id)} className="h-5 w-5 accent-sauge" />
                {m.label}
              </label>
            ))}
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

        {(
          <label className="block text-lg font-semibold">
            Si tu as Hashimoto : où en est ta thyroïde en ce moment ?
            <select name="phase" defaultValue={p?.phase_thyroide ?? "inconnu"} className={champ}>
              {phasesHashimoto.map((ph) => (
                <option key={ph.id} value={ph.id}>
                  {ph.label}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="flex cursor-pointer items-start gap-4 rounded-2xl bg-sauge/10 px-5 py-4">
          <input type="checkbox" name="accord" value="oui" required className="mt-1 h-5 w-5 accent-sauge" />
          <span className="leading-relaxed">
            J’accepte qu’Alliée enregistre ces informations pour calculer mes besoins. Je peux les modifier ou demander
            leur suppression à tout moment.
          </span>
        </label>

        <button type="submit" className="block w-full rounded-full bg-sauge px-6 py-4 text-lg font-semibold text-white">
          Enregistrer
        </button>
      </form>

      <p className="mt-10 text-sm leading-relaxed text-brun/70">
        Ce calcul est une estimation pour un adulte en bonne santé apparente. Il ne convient pas pendant une grossesse
        ou l’allaitement. Pendant une poussée, un cancer ou une perte de poids involontaire, tes besoins peuvent être
        plus élevés : suis les conseils de ton équipe soignante ou d’un diététicien.
      </p>
    </main>
  );
}
