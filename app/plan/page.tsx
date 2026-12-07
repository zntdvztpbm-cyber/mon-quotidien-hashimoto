import { redirect } from "next/navigation";
import { membreConnecte } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import PlanApercu from "../PlanApercu";
import { chargerBesoins } from "@/lib/profil";
import { LIEN_PAIEMENT } from "@/lib/offre";
import BanniereAchat from "./BanniereAchat";

export const metadata = { title: "Mon plan – Alliée" };

export default async function Plan() {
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
      <BanniereAchat lien={`${LIEN_PAIEMENT}?prefilled_email=${encodeURIComponent(email)}`} />
    </main>
  );
}
