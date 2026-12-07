import Link from "next/link";
import { ICONES_PHASES, PHASES, type Phase } from "./phases";

// Ligne « Selon ton cycle » : une bulle par phase ; celle du moment est entourée.
export default function CycleRecettes({ actuelle }: { actuelle: Phase | null }) {
  return (
    <section className="mt-10">
      <h2 className="font-titre text-xl font-semibold text-sauge">Selon ton cycle</h2>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {PHASES.map((p) => {
          const ici = actuelle?.id === p.id;
          return (
            <Link key={p.id} prefetch={true} href={`/recettes/cycle/${p.id}`} className="flex flex-col items-center gap-1.5 text-center">
              <span
                className="flex h-16 w-16 items-center justify-center rounded-full"
                style={{ background: p.fond, boxShadow: ici ? `0 0 0 3px #fff, 0 0 0 5px ${p.couleur}` : undefined }}
              >
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke={p.couleur} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={ICONES_PHASES[p.id]} />
                </svg>
              </span>
              <span className="text-xs text-brun/60">{p.jours}</span>
              <span className="text-sm font-semibold leading-tight">{p.label}</span>
              {ici && <span className="text-xs font-semibold" style={{ color: p.couleur }}>En ce moment</span>}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
