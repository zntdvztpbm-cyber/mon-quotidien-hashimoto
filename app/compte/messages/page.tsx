import Link from "next/link";
import { redirect } from "next/navigation";
import { membreConnecte } from "@/lib/acces";
import Reglages from "./Reglages";

export const metadata = { title: "Mes messages – Alliée" };

export default async function MesMessages() {
  const { statut } = await membreConnecte();
  if (statut !== "actif") redirect("/plan");
  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      <Link prefetch={true} href="/compte" className="text-sm font-semibold text-sauge underline">
        ← Retour à mon compte
      </Link>
      <h1 className="mt-4 font-titre text-3xl font-bold leading-tight">Mes messages</h1>
      <Link prefetch={true} href="/messages" className="mt-6 block rounded-full bg-sauge px-6 py-4 text-center text-lg font-semibold text-white">
        Ouvrir mes conversations
      </Link>
      <Reglages />
    </main>
  );
}
