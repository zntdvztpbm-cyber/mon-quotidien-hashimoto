import Link from "next/link";
import { redirect } from "next/navigation";
import { clientAdmin } from "@/lib/supabase";
import { lecteur } from "@/lib/acces";
import { type Passage } from "../transit-donnees";
import FormulaireTransit from "./FormulaireTransit";

export const dynamic = "force-dynamic";

export default async function PageTransit({ searchParams }: { searchParams: Promise<{ jour?: string; id?: string; ok?: string }> }) {
  const { email } = await lecteur();
  if (!email) redirect("/journal");
  const p = await searchParams;
  const aujourdhui = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(new Date());
  const jour = p.jour && /^\d{4}-\d{2}-\d{2}$/.test(p.jour) && p.jour <= aujourdhui ? p.jour : aujourdhui;
  const { data } = await clientAdmin().from("transit").select("id, heure, forme, details, note").eq("email", email).eq("jour", jour).order("heure");
  const passages: Passage[] = (data ?? []).map((l) => ({
    id: l.id as string,
    heure: String(l.heure).slice(0, 5),
    forme: (l.forme as number | null) ?? null,
    details: (l.details as string[] | null) ?? [],
    note: (l.note as string | null) ?? "",
  }));
  const choisi = passages.find((x) => x.id === p.id) ?? null;
  const date =
    jour === aujourdhui
      ? "Aujourd’hui"
      : new Date(`${jour}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const message = p.ok === "ajoute" ? "Passage enregistré" : p.ok === "modifie" ? "Modifications enregistrées" : p.ok === "supprime" ? "Passage supprimé" : "";

  return (
    <main className="etroit mx-auto max-w-xl px-6 pb-16 pt-8">
      <Link href={`/journal?jour=${jour}`} className="inline-flex min-h-11 items-center font-semibold text-sauge">
        ← Mon journal
      </Link>
      <h1 className="font-titre text-3xl font-bold leading-tight">Mon transit</h1>
      <p className="text-sm text-brun/60">
        {date.charAt(0).toUpperCase() + date.slice(1)} · {passages.length} passage{passages.length > 1 ? "s" : ""} enregistré{passages.length > 1 ? "s" : ""}
      </p>

      {passages.length > 0 && (
        <nav aria-label="Passages de la journée" className="-mx-6 mt-4 flex snap-x gap-2 overflow-x-auto px-6 pb-1">
          {passages.map((x) => (
            <Link
              key={x.id}
              prefetch={true}
              href={`/journal/transit?jour=${jour}&id=${x.id}`}
              aria-current={x.id === choisi?.id ? "true" : undefined}
              className={`flex min-h-11 shrink-0 snap-start items-center rounded-full border px-4 text-base font-semibold ${
                x.id === choisi?.id ? "border-sauge bg-sauge text-white" : "border-sauge/30 bg-white text-sauge"
              }`}
            >
              {x.heure}
            </Link>
          ))}
        </nav>
      )}

      <FormulaireTransit key={choisi?.id ?? `nouveau-${p.ok ?? ""}`} jour={jour} passage={choisi} message={message} aujourdhui={jour === aujourdhui} />
    </main>
  );
}
