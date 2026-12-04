import { abonneConnecte } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import { cartes, themes } from "./donnees";

export const metadata = { title: "Le savais-tu ? – Alliée" };

export default async function Savoir() {
  const { email } = await abonneConnecte();

  const { data: profil } = await clientAdmin()
    .from("abonnes")
    .select("pathologies")
    .eq("email", email.toLowerCase())
    .maybeSingle();
  const pathologies: string[] = profil?.pathologies?.length ? profil.pathologies : ["hashimoto"];

  const visibles = cartes.filter((c) => c.maladies.includes("*") || c.maladies.some((m) => pathologies.includes(m)));
  const themesVisibles = themes.filter((t) => visibles.some((c) => c.theme === t.id));

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      <a href="/espace" className="text-sm font-semibold text-sauge underline">
        ← Retour à mon espace
      </a>

      <h1 className="mt-4 font-titre text-3xl font-bold">Le savais-tu ?</h1>
      <p className="mt-3 leading-relaxed">
        Ta maladie expliquée simplement, en petites cartes. Prends ce qui te parle, laisse le reste, et va-y doucement.
      </p>

      {pathologies.some((p) => ["coeliaque", "sii", "hashimoto", "basedow", "lupus", "polyarthrite", "diabete1", "diabete2", "sopk", "crohn", "rectocolite", "cancer"].includes(p)) && (
        <a
          href="/compatibilite"
          className="mt-6 block rounded-2xl border border-sauge bg-white px-5 py-4 font-semibold text-sauge"
        >
          Puis-je manger ça ? Vérifie un aliment en un clin d&rsquo;œil →
        </a>
      )}

      <nav aria-label="Thèmes" className="mt-6 flex flex-wrap gap-2">
        {themesVisibles.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            className="rounded-full border border-sauge px-4 py-2 text-sm font-semibold text-sauge"
          >
            {t.titre}
          </a>
        ))}
      </nav>

      {themesVisibles.map((t) => (
        <section key={t.id} id={t.id} className="mt-12 scroll-mt-6">
          <h2 className="font-titre text-2xl font-semibold text-sauge">{t.titre}</h2>
          <p className="mt-1 text-sm text-brun/70">{t.intro}</p>

          <div className="mt-4 space-y-3">
            {visibles
              .filter((c) => c.theme === t.id)
              .map((c) => (
                <details key={c.id} className="rounded-2xl border border-sauge/30 bg-white px-5 py-4">
                  <summary className="cursor-pointer font-semibold">{c.titre}</summary>
                  <p className="mt-3 leading-relaxed">{c.texte}</p>
                  {c.essaye && (
                    <p className="mt-3 rounded-xl bg-creme px-4 py-3 text-sm leading-relaxed">
                      <strong className="text-terracotta">À essayer : </strong>
                      {c.essaye}
                    </p>
                  )}
                </details>
              ))}
          </div>
        </section>
      ))}

      <p className="mt-14 text-sm leading-relaxed text-brun/70">
        Ce contenu partage une approche basée sur l&rsquo;expérience et le bien-être. Il ne remplace en aucun cas ton suivi
        médical : continue de consulter ton médecin ou ton endocrinologue pour ton traitement et tes analyses.
      </p>
    </main>
  );
}
