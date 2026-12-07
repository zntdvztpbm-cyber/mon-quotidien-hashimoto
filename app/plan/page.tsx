import { redirect } from "next/navigation";
import { membreConnecte } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import PlanApercu from "../PlanApercu";
import { chargerBesoins } from "@/lib/profil";
import BanniereAchat from "./BanniereAchat";

export const metadata = { title: "Mon plan – Alliée" };

export default async function Plan({ searchParams }: { searchParams: Promise<{ paiement?: string }> }) {
  const { paiement } = await searchParams;
  const { email, statut } = await membreConnecte();
  if (statut === "actif") redirect("/espace");
  const { data } = await clientAdmin()
    .from("abonnes")
    .select("prenom, pathologies, phase_thyroide, regimes, genes, besoins")
    .eq("email", email)
    .maybeSingle();
  const t = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);
  // Quantités de la recette offerte : selon les besoins caloriques calculés à partir de sexe, âge, taille, poids et activité.
  const { facteur, total } = await chargerBesoins(email, t(data?.pathologies));
  return (
    <main className="mx-auto max-w-xl px-6 pb-40 pt-10">
      {paiement === "erreur" && (
        <p role="alert" className="mb-6 rounded-2xl border border-terracotta px-5 py-4 text-lg text-terracotta">
          La page de paiement n’a pas pu s’ouvrir. Réessaie dans un instant.
        </p>
      )}
      <PlanApercu
        prenom={(data?.prenom as string | null) ?? undefined}
        maladies={t(data?.pathologies)}
        phase={(data?.phase_thyroide as string | null) ?? null}
        regimes={t(data?.regimes)}
        genes={t(data?.genes)}
        besoins={t(data?.besoins)}
        facteur={facteur}
        total={total}
      />
      <BanniereAchat />
    </main>
  );
}
