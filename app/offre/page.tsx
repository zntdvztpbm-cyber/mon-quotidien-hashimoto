import { regimes, maladiesChoix } from "../app/donnees";
import { lecteur } from "@/lib/acces";

const LIEN_PAIEMENT = "https://buy.stripe.com/test_7sY3cxeGFbjX31K4bS7g400";
const EMAIL_CONTACT = "occhipintilou.lo@icloud.com";

const inclus = [
  "Les recettes de ton régime, avec l’explication de chaque association de nutriments",
  "« Puis-je manger ça ? » : un avis vert, orange ou rouge pour tes aliments, avec scan de code-barres, adapté à ta maladie",
  "Ton journal de bord, sans limite : sommeil, repas, énergie, ressenti",
  "Toutes les cartes « Le savais-tu ? » pour comprendre ta maladie",
  "La Map : les restaurants, cafés, boulangeries et pâtisseries adaptés à ton régime autour de toi, avec les avis des membres",
  "Les nouvelles recettes ajoutées au fil du temps",
];

const questions = [
  {
    q: "Est-ce que ça marche pour mon cas ?",
    r: "Alliée t’accompagne pour Hashimoto, Basedow, la maladie cœliaque, l’intestin irritable, Crohn, la rectocolite, le SOPK, le diabète de type 1 et 2, le lupus, la polyarthrite rhumatoïde et le cancer. Les recettes sont classées par régime (sans lactose, sans gluten, sans FODMAP, végétarien, vegan, anti-inflammatoire), et tu peux en combiner plusieurs : tu ne vois que celles qui te concernent. Alliée accompagne ton quotidien, elle ne soigne pas et ne remplace pas le suivi de ton médecin.",
  },
  {
    q: "Combien de temps ça me prend ?",
    r: "Le journal se remplit en 30 secondes par jour. Les recettes sont pensées pour le quotidien, avec des ingrédients simples. Pour un aliment ou un produit, tu tapes son nom ou tu scannes le code-barres : l’avis s’affiche en quelques secondes.",
  },
  {
    q: "Et si je veux arrêter ?",
    r: `Tu arrêtes quand tu veux, sans justification. Écris-nous à ${EMAIL_CONTACT} : ton abonnement s’arrête avant le prochain prélèvement.`,
  },
  {
    q: "À quoi sert exactement ce que je paie ?",
    r: "À l’accès complet : les recettes de ton régime, « Puis-je manger ça ? » avec le scan de code-barres, le journal de bord sans limite, les cartes explicatives, la Map des lieux adaptés à ton régime avec les avis des membres, et les nouveautés.",
  },
];

export default async function Offre({ searchParams }: { searchParams: Promise<{ regime?: string; maladie?: string; phase?: string }> }) {
  const { regime, maladie } = await searchParams;
  const choix = regimes.filter((r) => r.id !== "aucun" && (regime ?? "").split(",").includes(r.id));
  const situation = maladiesChoix.find((m) => m.id === maladie);
  // Compte déjà créé : l'adresse est pré-remplie sur la page de paiement, pour que l'abonnement se rattache au bon compte.
  const { membre } = await lecteur();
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
