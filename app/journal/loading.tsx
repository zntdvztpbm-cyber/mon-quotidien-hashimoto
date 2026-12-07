// Pendant l'ouverture d'un autre jour du journal : la page s'affiche tout de suite, avec des blocs en attente.
export default function Chargement() {
  return (
    <main className="mx-auto max-w-xl animate-pulse px-6 pb-16 pt-10" aria-busy="true" aria-label="Chargement du journal">
      <div className="h-9 w-2/3 rounded-xl bg-sauge/15" />
      <div className="mt-6 h-20 rounded-2xl bg-sauge/10" />
      <div className="mt-6 space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 rounded-2xl bg-sauge/10" />
        ))}
      </div>
    </main>
  );
}
