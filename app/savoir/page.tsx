import Link from "next/link";
import { Bandeau } from "../Verrou";
import Verrou from "../Verrou";
import { cartesLecteur } from "./lecteur-cartes";

export const metadata = { title: "Le savais-tu ? – Alliée" };

// Page d'accueil de « Le savais-tu ? » : un thème par carte ; chaque thème s'ouvre sur sa propre page.
export default async function Savoir() {
  const { abonne, visibles, themesVisibles } = await cartesLecteur();

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      {!abonne && <Bandeau />}
      <h1 className=" font-titre text-3xl font-bold">Le savais-tu ?</h1>
      <p className="mt-3 leading-relaxed">
        Ta maladie expliquée simplement, en petites cartes. Prends ce qui te parle, laisse le reste, et va-y doucement.
      </p>

      <Verrou actif={!abonne}>
        <div className="md:grid md:grid-cols-2 md:gap-x-6">
          {themesVisibles.map((t) => {
            const n = visibles.filter((c) => c.theme === t.id).length;
            return (
              <Link
                key={t.id}
                prefetch={true}
                href={`/savoir/${t.id}`}
                className="mt-6 flex items-start justify-between gap-4 rounded-3xl border border-sauge/30 bg-white px-5 py-5 active:opacity-70"
              >
                <span>
                  <span className="block font-titre text-2xl font-semibold text-sauge">{t.titre}</span>
                  <span className="mt-1 block text-sm text-brun/70">{t.intro}</span>
                  <span className="mt-2 block text-sm font-semibold text-terracotta">
                    {n} carte{n > 1 ? "s" : ""}
                  </span>
                </span>
                <svg viewBox="0 0 24 24" className="mt-2 h-5 w-5 shrink-0 text-sauge" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            );
          })}
        </div>
      </Verrou>

      <p className="mt-14 text-sm leading-relaxed text-brun/70">
        Ce contenu partage une approche basée sur l&rsquo;expérience et le bien-être. Il ne remplace en aucun cas ton suivi
        médical : continue de consulter ton médecin ou ton endocrinologue pour ton traitement et tes analyses.
      </p>
    </main>
  );
}
