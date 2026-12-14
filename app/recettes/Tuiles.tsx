import Link from "next/link";

// Rubriques présentées comme le sommaire d'un magazine : titre en Playfair, accroche en italique,
// fines lignes de séparation, nombre de recettes discret.
export default function Tuiles({ items }: { items: { href: string; label: string; accroche?: string; nombre: number }[] }) {
  return (
    <ul className="mt-4 border-t border-[#e3dccf] md:grid md:grid-cols-2 md:gap-4 md:border-t-0 lg:grid-cols-3">
      {items.map((t) => (
        <li key={t.href} className="border-b border-[#e3dccf] md:rounded-2xl md:border md:bg-white md:px-4">
          <Link prefetch={true} href={t.href} className="flex items-center gap-3 py-5 pl-1 pr-1 active:opacity-60">
            <span className="min-w-0 flex-1">
              <span className="block font-titre text-[1.35rem] font-medium leading-snug">{t.label}</span>
              {t.accroche && <span className="mt-0.5 block text-sm italic text-brun/60">{t.accroche}</span>}
            </span>
            {t.nombre ? (
              <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.08em] text-brun/50" aria-label={`${t.nombre} recette${t.nombre > 1 ? "s" : ""}`}>
                {t.nombre}
              </span>
            ) : (
              <span className="shrink-0 text-xs italic text-brun/50">bientôt</span>
            )}
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-sauge" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 5 7 7-7 7" />
            </svg>
          </Link>
        </li>
      ))}
    </ul>
  );
}
