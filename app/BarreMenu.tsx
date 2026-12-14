"use client";
// Menu de l'appli : 5 icônes fixées en bas de l'écran sur téléphone, menu sur le côté gauche sur iPad et ordinateur.
// Visible seulement dans l'espace membre.
import Link from "next/link";
import { usePathname } from "next/navigation";

const trait = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const ONGLETS = [
  {
    href: "/espace",
    label: "Accueil",
    icone: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path {...trait} d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
      </svg>
    ),
  },
  {
    href: "/recettes",
    label: "Recettes",
    icone: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path {...trait} d="M12 7c-2-2-6-1.5-7 2-1 4 1.5 11 4.5 11 1 0 1.5-.5 2.5-.5s1.5.5 2.5.5c3 0 5.5-7 4.5-11-1-3.5-5-4-7-2z" />
        <path {...trait} d="M12 7c0-2 1-3.5 3-4" />
      </svg>
    ),
  },
  {
    href: "/map",
    label: "Map",
    icone: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path {...trait} d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
        <circle {...trait} cx="12" cy="9.5" r="2.5" />
      </svg>
    ),
  },
  {
    href: "/savoir",
    label: "Savoir",
    icone: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path {...trait} d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
        <path {...trait} d="M4 21V5M8 8h7M8 12h5" />
      </svg>
    ),
  },
  {
    href: "/journal",
    label: "Journal",
    icone: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <rect {...trait} x="3" y="5" width="18" height="16" rx="2" />
        <path {...trait} d="M3 10h18M8 3v4M16 3v4" />
      </svg>
    ),
  },
];

export default function BarreMenu() {
  const chemin = usePathname() ?? "";
  const ici = chemin.startsWith("/profil") || chemin.startsWith("/compte") || chemin.startsWith("/situation") ? "/espace" : chemin.startsWith("/messages") ? "/map" : chemin.startsWith("/compatibilite") || chemin.startsWith("/recettes") ? "/recettes" : chemin;
  const actif = ONGLETS.find((o) => ici === o.href || ici.startsWith(o.href + "/"));
  if (!actif) return null;

  return (
    <>
      <div aria-hidden="true" className="h-24 md:hidden" />
      <nav
        aria-label="Menu principal"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-sauge/20 bg-creme/95 backdrop-blur md:inset-y-0 md:right-auto md:w-56 md:border-t-0 md:border-r md:bg-white"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <p className="hidden px-7 pb-6 pt-8 font-titre text-3xl font-bold text-sauge md:block">Alliée</p>
        <ul className="mx-auto flex max-w-xl justify-around md:mx-0 md:flex-col md:justify-start md:gap-1 md:px-3">
          {ONGLETS.map((o) => {
            const ici = o === actif;
            return (
              <li key={o.href} className="flex-1 md:flex-none">
                {/* Navigation sans rechargement, page préparée à l'avance : l'onglet s'ouvre tout de suite. */}
                <Link
                  href={o.href}
                  prefetch={true}
                  aria-current={ici ? "page" : undefined}
                  className={`flex min-h-14 flex-col items-center justify-center gap-1 py-2 text-xs md:min-h-12 md:flex-row md:justify-start md:gap-3 md:rounded-xl md:px-4 md:text-base ${
                    ici ? "font-bold text-sauge md:bg-sauge/10" : "text-brun/60 md:text-brun/80 md:hover:bg-creme"
                  }`}
                >
                  {o.icone}
                  <span>{o.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link prefetch={true} href="/compte" className="absolute bottom-6 left-3 right-3 hidden min-h-12 items-center gap-3 rounded-xl px-4 text-brun/80 hover:bg-creme md:flex">
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <circle {...trait} cx="12" cy="8" r="4" />
            <path {...trait} d="M4 21a8 8 0 0 1 16 0" />
          </svg>
          Mon compte
        </Link>
      </nav>
    </>
  );
}
