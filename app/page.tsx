import Intro from "./Intro";
const maladies = [
  "Hashimoto",
  "Basedow",
  "Maladie cœliaque",
  "Intestin irritable",
  "Crohn",
  "Rectocolite hémorragique",
  "SOPK",
  "Diabète de type 1",
  "Diabète de type 2",
  "Lupus",
  "Polyarthrite rhumatoïde",
  "Cancer",
];

const bienfaits = [
  {
    titre: "Puis-je manger ça ?",
    texte:
      "Tape le nom d'un aliment ou scanne le code-barres d'un produit : tu vois tout de suite un avis vert, orange ou rouge, adapté à ta maladie.",
  },
  {
    titre: "Des recettes pour ton régime",
    texte: "Sans lactose, sans gluten, vegan, végétarien ou anti-inflammatoire : tu ne vois que ce qui te concerne.",
  },
  {
    titre: "Un journal de bord sans limite",
    texte: "Sommeil, repas, énergie, ressenti : note ta journée en 30 secondes et repère ce qui te fait du bien.",
  },
  {
    titre: "Le savais-tu ?",
    texte: "Ta maladie expliquée simplement, en petites cartes faciles à lire.",
  },
];

export default function Accueil() {
  return (
    <>
    <Intro />
    <main className="mx-auto max-w-xl px-6 pb-16 pt-12">
      <p className="font-titre text-xl font-semibold text-sauge">Alliée</p>
      <h1 className="mt-3 font-titre text-4xl font-bold leading-tight">
        Savoir quoi mettre dans ton assiette avec ta maladie, jour après jour.
      </h1>
      <p className="mt-5 text-lg leading-relaxed">
        Chaque jour, tu te demandes ce que tu peux manger, pourquoi tu es fatiguée et si ce que tu fais t&rsquo;aide
        vraiment. Alliée t&rsquo;accompagne au quotidien, avec des repères simples et sourcés.
      </p>

      <a
        href="/connexion"
        className="mt-8 block rounded-full border-2 border-sauge px-6 py-4 text-center text-lg font-semibold text-sauge focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauge"
      >
        Me connecter
      </a>
      <a
        href="/commencer"
        className="mt-3 block rounded-full bg-terracotta px-6 py-4 text-center text-lg font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauge"
      >
        Commencer gratuitement
      </a>
      <p className="mt-3 text-center text-sm">Trois questions, deux minutes, sans carte bancaire.</p>
      <a href="/espace" className="mt-4 block text-center font-semibold text-sauge underline">
        Découvrir l&rsquo;appli sans m&rsquo;inscrire
      </a>

      <section className="mt-12">
        <h2 className="font-titre text-xl font-semibold text-sauge">Pour quelle maladie ?</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {maladies.map((m) => (
            <li key={m} className="rounded-full border border-sauge/40 px-4 py-2 text-sm">
              {m}
            </li>
          ))}
        </ul>
      </section>

      <ul className="mt-12 divide-y divide-sauge/30 border-y border-sauge/30">
        {bienfaits.map((b) => (
          <li key={b.titre} className="py-5">
            <h2 className="font-titre text-xl font-semibold text-sauge">{b.titre}</h2>
            <p className="mt-1 leading-relaxed">{b.texte}</p>
          </li>
        ))}
      </ul>

      <footer className="mt-14 text-sm leading-relaxed text-brun/70">
        Alliée accompagne, elle ne soigne pas. Ce contenu ne remplace pas le suivi de ton médecin ni ton traitement.
      </footer>
    </main>
    </>
  );
}
