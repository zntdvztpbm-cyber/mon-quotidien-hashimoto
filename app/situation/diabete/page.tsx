import { clientAdmin } from "@/lib/supabase";
import { abonneConnecte } from "@/lib/acces";
import { maladies } from "../../savoir/donnees";
import { enregistrerGroupe } from "../actions";

const EMAIL_CONTACT = "occhipintilou.lo@gmail.com";

export const metadata = { title: "Mon diabète – Alliée" };

export default async function Diabete({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { email } = await abonneConnecte();
  const { erreur } = await searchParams;

  const { data } = await clientAdmin()
    .from("abonnes")
    .select("pathologies")
    .eq("email", email.toLowerCase())
    .maybeSingle();
  const actuelles: string[] = data?.pathologies?.length ? data.pathologies : [];
  const types = maladies.filter((m) => m.groupe === "diabete" && m.disponible);

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      <h1 className="font-titre text-3xl font-bold leading-tight">Mon diabète</h1>
      <p className="mt-3 text-lg leading-relaxed">
        Les deux types de diabète sont très différents : choisis le tien pour voir les cartes qui te correspondent.
        Si tu ne sais pas, demande à ton médecin. Pour retirer le diabète de ta situation, laisse tout décoché.
      </p>

      <form action={enregistrerGroupe}>
        <input type="hidden" name="groupe" value="diabete" />

        <div className="mt-6 space-y-3">
          {types.map((m) => (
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
              ? "Il faut garder au moins une situation et cocher la case d’accord. Pour retirer le diabète, choisis d’abord une autre situation sur la page précédente."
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
        <a href="/situation" className="text-sauge underline">
          Retour à ma situation
        </a>
      </p>
      <p className="mt-6 text-sm leading-relaxed text-brun/70">Ce contenu ne remplace pas le suivi de ton médecin.</p>
    </main>
  );
}
