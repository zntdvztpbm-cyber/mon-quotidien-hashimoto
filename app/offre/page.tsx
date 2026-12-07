import { regimes, maladiesChoix } from "../app/donnees";
import { lecteur } from "@/lib/acces";
import { redirect } from "next/navigation";
import { LIEN_PAIEMENT, EMAIL_CONTACT, inclus, questions } from "@/lib/offre";

export default async function Offre({ searchParams }: { searchParams: Promise<{ regime?: string; maladie?: string; phase?: string }> }) {
  const { regime, maladie } = await searchParams;
  const choix = regimes.filter((r) => r.id !== "aucun" && (regime ?? "").split(",").includes(r.id));
  const situation = maladiesChoix.find((m) => m.id === maladie);
  // Compte déjà créé : l'adresse est pré-remplie sur la page de paiement, pour que l'abonnement se rattache au bon compte.
  const { membre, abonne } = await lecteur();
  // Compte gratuit : tout est réuni sur « Mon plan ».
  if (membre && !abonne) redirect("/plan");
  const lienPaiement = membre ? `${LIEN_PAIEMENT}?prefilled_email=${encodeURIComponent(membre)}` : LIEN_PAIEMENT;

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      <h1 className="font-titre text-3xl font-bold leading-tight">Voilà ton plan, prêt.</h1>
      <p className="mt-3 text-lg leading-relaxed">
        {situation ? `Il est construit autour de ta situation : ${situation.label}. ` : ""}
        {choix.length ? `Et de ton régime : ${choix.map((r) => r.label.toLowerCase()).join(", ")}. ` : ""}
        Il ne te reste qu’à le garder, et à l’utiliser chaque jour.
      </p>

      <ul className="mt-6 list-inside list-disc leading-relaxed">
        {inclus.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>

      <section className="mt-8 border-y border-sauge/30 py-6">
        <p className="font-titre text-4xl font-bold">9,90 € par mois</p>
        <p className="mt-1">Soit environ 0,33 € par jour.</p>
      </section>

      <section className="mt-6 rounded-2xl border border-sauge p-5">
        <h2 className="font-titre text-xl font-semibold text-sauge">Satisfaite ou remboursée pendant 14 jours</h2>
        <p className="mt-2 leading-relaxed">
          Si l’accès ne te convient pas, écris-nous à {EMAIL_CONTACT} dans les 14 jours qui suivent ton paiement.
          Tu es remboursée sous 5 jours ouvrés, sans question.
        </p>
      </section>

      <a
        href={lienPaiement}
        className="mt-8 block rounded-full bg-terracotta px-6 py-4 text-center text-lg font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauge"
      >
        Garder mon plan
      </a>
      <p className="mt-3 text-center text-sm">Sans engagement, résiliable à tout moment.</p>

      <h2 className="mt-14 font-titre text-2xl font-semibold">Tes questions</h2>
      <div className="mt-3 divide-y divide-sauge/30 border-y border-sauge/30">
        {questions.map((x) => (
          <details key={x.q} className="py-4">
            <summary className="cursor-pointer text-lg font-semibold">{x.q}</summary>
            <p className="mt-2 leading-relaxed">{x.r}</p>
          </details>
        ))}
      </div>

      <p className="mt-10 text-sm leading-relaxed text-brun/70">
        Alliée accompagne, elle ne soigne pas. Ce contenu ne remplace pas le suivi de ton médecin.
      </p>
    </main>
  );
}
