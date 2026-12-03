export default function Merci() {
  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-12">
      <h1 className="font-titre text-3xl font-bold leading-tight">Merci, ton paiement est confirmé.</h1>
      <p className="mt-4 text-lg leading-relaxed">
        Ton plan est prêt. Pour l’ouvrir, connecte-toi avec l’adresse email que tu viens d’utiliser pour payer : tu
        recevras un lien de connexion.
      </p>
      <a
        href="/connexion"
        className="mt-8 block rounded-full bg-terracotta px-6 py-4 text-center text-lg font-semibold text-white"
      >
        Ouvrir mon plan
      </a>
      <p className="mt-6 text-sm leading-relaxed text-brun/70">
        Si le message n’arrive pas dans quelques minutes, regarde dans tes courriers indésirables.
      </p>
    </main>
  );
}
