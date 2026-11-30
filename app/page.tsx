const bienfaits = [
  { titre: "Des recettes pour ton régime", texte: "Sans lactose, sans gluten, vegan, végétarien ou anti-inflammatoire : tu ne vois que ce qui te concerne." },
  { titre: "Un journal de bord sans limite", texte: "Sommeil, repas, énergie, ressenti : note ta journée en 30 secondes et repère ce qui te fait du bien." },
  { titre: "Le savais-tu ?", texte: "Ta maladie expliquée simplement, en petites cartes faciles à lire." },
];

export default function Accueil() {
  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-12">
      <h1 className="font-titre text-4xl font-bold leading-tight">
        Comprendre ton Hashimoto et savoir quoi mettre dans ton assiette, jour après jour.
      </h1>
      <p className="mt-5 text-lg leading-relaxed">
        Chaque jour, tu te demandes ce que tu peux manger, pourquoi tu es fatiguée et si ce que tu fais t&rsquo;aide
        vraiment. Ici, tout est réuni au même endroit.
      </p>

      <a
        href="/commencer"
        className="mt-8 block rounded-full bg-terracotta px-6 py-4 text-center text-lg font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauge"
      >
        Commencer gratuitement
      </a>
      <p className="mt-3 text-center text-sm">Trois questions, deux minutes, sans carte bancaire.</p>

      <ul className="mt-14 divide-y divide-sauge/30 border-y border-sauge/30">
        {bienfaits.map((b) => (
          <li key={b.titre} className="py-5">
            <h2 className="font-titre text-xl font-semibold text-sauge">{b.titre}</h2>
            <p className="mt-1 leading-relaxed">{b.texte}</p>
          </li>
        ))}
      </ul>

      <footer className="mt-14 text-sm leading-relaxed text-brun/70">
        Ce contenu ne remplace pas le suivi de ton médecin.
      </footer>
    </main>
  );
}
