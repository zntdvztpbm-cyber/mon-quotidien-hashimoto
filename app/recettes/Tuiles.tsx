import Link from "next/link";

// Liste de rubriques à toucher (une ligne par rubrique, avec le nombre de recettes).
export default function Tuiles({ items }: { items: { href: string; label: string; nombre: number }[] }) {
  return (
    <ul className="mt-4 divide-y divide-sauge/20 overflow-hidden rounded-2xl border border-sauge/30 bg-white">
      {items.map((t) => (
        <li key={t.href}>
          <Link prefetch={true} href={t.href} className="flex items-center justify-between gap-3 px-5 py-4">
            <span>
              <span className="block text-lg font-semibold">{t.label}</span>
              <span className="block text-sm text-brun/60">{t.nombre ? `${t.nombre} recette${t.nombre > 1 ? "s" : ""}` : "Bientôt"}</span>
            </span>
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-sauge" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 5 7 7-7 7" />
            </svg>
          </Link>
        </li>
      ))}
    </ul>
  );
}
