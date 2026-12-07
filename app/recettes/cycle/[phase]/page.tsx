import Link from "next/link";
import { notFound } from "next/navigation";
import { ICONES_PHASES, PHASES } from "../../phases";
import ListeRecettes from "../../ListeRecettes";

const TYPES = [
  { id: "", label: "Tout" },
  { id: "petits-dejeuners", label: "Petit-déj" },
  { id: "repas", label: "Repas" },
  { id: "collations", label: "Collations" },
];

export default async function PagePhase({ params, searchParams }: { params: Promise<{ phase: string }>; searchParams: Promise<{ regime?: string; type?: string }> }) {
  const { phase } = await params;
  const p = PHASES.find((x) => x.id === phase);
  if (!p) notFound();
  const { regime, type = "" } = await searchParams;
  const base = `/recettes/cycle/${p.id}`;
  return (
    <ListeRecettes
      titre={`Phase ${p.label.toLowerCase()}`}
      retour={{ href: "/recettes", label: "Recettes" }}
      ici={type ? `${base}?type=${type}` : base}
      garder={(r) => (p.toutes || !!r.phases?.includes(p.id)) && (!type || r.rubrique === type)}
      regime={regime}
      entete={
        <>
          <div className="mt-4 flex gap-4 rounded-2xl px-4 py-4" style={{ background: p.fond }}>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke={p.couleur} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={ICONES_PHASES[p.id]} />
              </svg>
            </span>
            <div>
              <p className="text-sm font-semibold" style={{ color: p.couleur }}>
                {p.jours}
              </p>
              <p className="mt-1 leading-relaxed">{p.texte}</p>
            </div>
          </div>
          <p className="mt-2 text-xs text-brun/60">Repères pour un cycle de 28 jours.</p>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filtrer par type">
            {TYPES.map((t) => (
              <Link
                key={t.id}
                prefetch={true}
                href={t.id ? `${base}?type=${t.id}` : base}
                aria-pressed={type === t.id}
                className={`rounded-full border px-4 py-2 text-sm ${type === t.id ? "border-transparent text-white" : "border-sauge/40 text-brun"}`}
                style={type === t.id ? { background: p.couleur } : undefined}
              >
                {t.label}
              </Link>
            ))}
          </div>
        </>
      }
    />
  );
}
