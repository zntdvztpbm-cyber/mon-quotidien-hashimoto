import { redirect } from "next/navigation";
import { membreConnecte } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import PlanApercu from "../PlanApercu";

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
  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      <PlanApercu
        prenom={(data?.prenom as string | null) ?? undefined}
        maladies={t(data?.pathologies)}
        phase={(data?.phase_thyroide as string | null) ?? null}
        regimes={t(data?.regimes)}
        genes={t(data?.genes)}
        besoins={t(data?.besoins)}
      />
    </main>
  );
}
