export default function NonTrouvee() {
  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-16">
      <h1 className="font-titre text-3xl font-bold leading-tight">Cette page n’existe pas.</h1>
      <p className="mt-4 text-lg leading-relaxed">
        Le lien est peut-être incomplet, ou la page a changé d’adresse.
      </p>
      <a
        href="/"
        className="mt-8 block rounded-full bg-terracotta px-6 py-4 text-center text-lg font-semibold text-white"
      >
        Retour à l’accueil
      </a>
    </main>
  );
}
