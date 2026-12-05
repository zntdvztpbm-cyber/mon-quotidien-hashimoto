import { lecteur } from "@/lib/acces";
import { Bandeau } from "../Verrou";

export const metadata = { title: "Map – Alliée" };

export default async function Carte() {
  const { abonne } = await lecteur();
  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      {!abonne && <Bandeau />}
      <h1 className="font-titre text-3xl font-bold leading-tight">Map</h1>
      <div className="mt-6 rounded-2xl border border-sauge/30 bg-white px-5 py-6 leading-relaxed">
        <p className="text-lg font-semibold">Bientôt ici</p>
        <p className="mt-2 text-brun/80">Cet espace est en préparation. Il arrive dans une prochaine mise à jour.</p>
      </div>
    </main>
  );
}
