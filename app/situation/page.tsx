import { clientAdmin } from "@/lib/supabase";
import { abonneConnecte } from "@/lib/acces";
import { maladies, groupes } from "../savoir/donnees";
import { enregistrerSituation } from "./actions";

const EMAIL_CONTACT = "occhipintilou.lo@gmail.com";

export const metadata = { title: "Ma situation – Alliée" };

export default async function Situation({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; groupe?: string }>;
}) {
  const { email } = await abonneConnecte();
  const { erreur, groupe } = await searchParams;

  const { data } = await clientAdmin()
    .from("abonnes")
    .select("pathologies")
    .eq("email", email.toLowerCase())
    .maybeSingle();
  const actuelles: string[] = data?.pathologies?.length ? data.pathologies : ["hashimoto"];

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      <h1 className="font-titre text-3xl font-bold leading-tight">Ma situation</h1>
      <p className="mt-3 text-lg leading-relaxed">
        Choisis ta maladie : tu ne verras que les cartes « Le savais-tu ? » qui te concernent. Tu peux en choisir
        plusieurs et changer à tout moment.
      </p>

      {groupe && (
        <p role="status" className="mt-4 rounded-2xl bg-sauge/15 px-5 py-4 text-lg leading-relaxed">
          Ton choix est enregistré. Décoche ci-dessous les situations qui ne te concernent pas, puis appuie sur
          « Enregistrer » pour voir tes cartes.
        </p>
      )}

      <form action={enregistrerSituation}>
        <div className="mt-6 space-y-3">
          {maladies
            .filter((m) => !m.groupe)
            .map((m) => (
              <label
                key={m.id}
                className="flex cursor-pointer items-center gap-4 rounded-2xl border border-sauge/40 bg-white px-5 py-4 text-lg"
              >
                <input
                  type="checkbox"
                  name="maladie"
                  value={m.id}
                  defaultChecked={actuelles.includes(m.id)}
                  className="h-6 w-6 accent-[var(--color-sauge)]"
                />
                <span>{m.label}</span>
              </label>
            ))}

          {groupes.map((g) => {
            const choisis = maladies
              .filter((m) => m.groupe === g.id && actuelles.includes(m.id))
              .map((m) => m.court ?? m.label);
            return (
              <div key={g.id} className="rounded-2xl border border-sauge/40 bg-white px-5 py-4">
                <label className="flex cursor-pointer items-center gap-4 text-lg">
                  <input
                    type="checkbox"
                    name="groupe"
                    value={g.id}
                    defaultChecked={choisis.length > 0}
                    className="h-6 w-6 accent-[var(--color-sauge)]"
                  />
                  <span>
                    {g.label}
                    {choisis.length > 0 && <span className="text-sauge"> : {choisis.join(" et ")}</span>}
                  </span>
                </label>
                <a href={`/situation/${g.id}`} className="mt-3 block pl-10 text-base text-sauge underline">
                  {choisis.length > 0 ? "Changer le type" : "Choisir le type"} →
                </a>
              </div>
            );
          })}
        </div>

        <label className="mt-6 flex cursor-pointer items-start gap-4 leading-relaxed">
          <input
            type="checkbox"
            name="accord"
            value="oui"
            required
            className="mt-1 h-6 w-6 shrink-0 accent-[var(--color-sauge)]"
          />
          <span>
            Je choisis de partager cette information, qui concerne ma santé. Elle sert uniquement à m’afficher les
            contenus qui me concernent, elle n’est ni vendue ni partagée. Elle est stockée chez notre hébergeur
            Supabase, en Europe, et je peux demander sa suppression à tout moment en écrivant à {EMAIL_CONTACT}.
          </span>
        </label>

        {erreur && (
          <p role="alert" className="mt-4 text-lg leading-relaxed text-terracotta">
            {erreur === "1"
              ? "Choisis au moins une maladie et coche la case d’accord."
              : "L’enregistrement n’a pas fonctionné. Réessaie dans un instant."}
          </p>
        )}

        <button
          type="submit"
          className="mt-8 block w-full rounded-full bg-terracotta px-6 py-4 text-lg font-semibold text-white"
        >
          Enregistrer
        </button>
      </form>

      <p className="mt-8">
        <a href="/espace" className="text-sauge underline">
          Retour à mon plan
        </a>
      </p>
      <p className="mt-6 text-sm leading-relaxed text-brun/70">Ce contenu ne remplace pas le suivi de ton médecin.</p>
    </main>
  );
}
