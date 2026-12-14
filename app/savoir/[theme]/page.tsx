import { notFound } from "next/navigation";
import { Bandeau } from "../../Verrou";
import Verrou from "../../Verrou";
import Retour from "../../recettes/Retour";
import { cartesLecteur } from "../lecteur-cartes";

// Page d'un thème de « Le savais-tu ? » : ses cartes, à déplier une par une.
export default async function ThemeSavoir({ params }: { params: Promise<{ theme: string }> }) {
  const { theme } = await params;
  const { abonne, visibles, complements, themesVisibles } = await cartesLecteur();
  const t = themesVisibles.find((x) => x.id === theme);
  if (!t) notFound();
  const cartesTheme = visibles.filter((c) => c.theme === t.id);

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-6">
      {!abonne && <Bandeau />}
      <Retour href="/savoir" label="Le savais-tu ?" />
      <h1 className="mt-2 font-titre text-3xl font-bold leading-tight text-sauge">{t.titre}</h1>
      <p className="mt-2 leading-relaxed text-brun/80">{t.intro}</p>

      <Verrou actif={!abonne}>
        <div className="mt-6 space-y-3 md:grid md:grid-cols-2 md:items-start md:gap-4 md:space-y-0">
          {cartesTheme.map((c) => (
            <details key={c.id} className="rounded-2xl border border-sauge/30 bg-white px-5 py-4">
              <summary className="cursor-pointer font-semibold">{c.titre}</summary>
              <p className="mt-3 leading-relaxed">{c.texte}</p>
              {(complements.get(c.id) ?? []).map((x) => (
                <p key={x.label} className="mt-3 leading-relaxed">
                  <strong>{x.label} : </strong>
                  {x.texte}
                </p>
              ))}
              {c.essaye && (
                <p className="mt-3 rounded-xl bg-creme px-4 py-3 text-sm leading-relaxed">
                  <strong className="text-terracotta">À essayer : </strong>
                  {c.essaye}
                </p>
              )}
            </details>
          ))}
        </div>
      </Verrou>

      <p className="mt-14 text-sm leading-relaxed text-brun/70">
        Ce contenu partage une approche basée sur l&rsquo;expérience et le bien-être. Il ne remplace en aucun cas ton suivi
        médical : continue de consulter ton médecin ou ton endocrinologue pour ton traitement et tes analyses.
      </p>
    </main>
  );
}
