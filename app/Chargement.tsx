"use client";
// Écran d'attente : voile blanc, le A d'Alliée s'écrit et se colore, puis un cœur terracotta part du pied du A,
// l'entoure et s'arrête un peu après la pointe du bas. Il ne s'affiche que si l'attente dépasse un tiers de seconde :
// changement de page, enregistrement (actions serveur), connexion.
import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const DELAI = 350;
const COEUR = "M95 91 C101 92 107 89 107 83 C107 77 99 76 99 82 C99 88 113 88 121 74 C131 56 129 30 111 21 C95 13 80 21 72 35 C65 21 50 13 34 19 C14 27 9 52 21 72 C33 92 55 110 70 124 C80 115 89 104 95 91";

export default function Chargement() {
  const [visible, setVisible] = useState(false);
  const enCours = useRef(0);
  const minuteur = useRef<number | null>(null);
  const modele = useRef<SVGPathElement>(null);
  const trait = useRef<SVGPolylineElement>(null);
  const rideau = useRef<SVGRectElement>(null);
  const chemin = usePathname();
  const params = useSearchParams();

  const demarrer = () => {
    enCours.current++;
    if (minuteur.current === null) minuteur.current = window.setTimeout(() => setVisible(true), DELAI);
  };
  const terminer = (tout = false) => {
    enCours.current = tout ? 0 : Math.max(0, enCours.current - 1);
    if (enCours.current > 0) return;
    if (minuteur.current !== null) clearTimeout(minuteur.current);
    minuteur.current = null;
    setVisible(false);
  };

  // La page a changé : l'attente est finie.
  useEffect(() => terminer(true), [chemin, params]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // 1. Liens internes (onglets, pages) : rechargement complet ou navigation de l'appli.
    const clic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      demarrer();
    };
    // 2. Actions serveur (enregistrer, se connecter…) et navigations de l'appli : suivies via fetch.
    const original = window.fetch;
    window.fetch = async (...args: Parameters<typeof fetch>) => {
      const init = args[1];
      const entetes = new Headers(init?.headers ?? (args[0] instanceof Request ? args[0].headers : undefined));
      const suivi = (entetes.has("Next-Action") || entetes.has("RSC")) && !entetes.has("Next-Router-Prefetch");
      if (!suivi) return original(...args);
      demarrer();
      try {
        return await original(...args);
      } finally {
        terminer();
      }
    };
    // 3. Retour arrière (page restaurée depuis la mémoire du navigateur) : on enlève le voile.
    const retour = () => terminer(true);
    document.addEventListener("click", clic, true);
    window.addEventListener("pageshow", retour);
    return () => {
      document.removeEventListener("click", clic, true);
      window.removeEventListener("pageshow", retour);
      window.fetch = original;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Animation : le A se colore de gauche à droite (1,2 s), puis le cœur se trace en boucle.
  useEffect(() => {
    if (!visible || !modele.current) return;
    const m = modele.current;
    const L = m.getTotalLength();
    let pointe = 0, meilleur = Infinity;
    for (let i = 0; i <= 400; i++) {
      const p = m.getPointAtLength((L * i) / 400);
      const d = Math.hypot(p.x - 70, p.y - 124);
      if (d < meilleur) { meilleur = d; pointe = i / 400; }
    }
    const arret = pointe + 0.35 * (1 - pointe);
    const N = 300;
    const pts = Array.from({ length: N + 1 }, (_, i) => {
      const p = m.getPointAtLength((L * arret * i) / N);
      return `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
    });
    const debut = performance.now();
    let raf = 0;
    const pas = (t: number) => {
      const e = (t - debut) / 1000;
      rideau.current?.setAttribute("width", String(Math.round(36 + 68 * Math.min(1, e / 1.2))));
      if (e > 1.2 && trait.current) {
        const k = ((e - 1.2) % 2.8) / 2.8;
        const dessin = Math.min(1, k / 0.65);
        const n = Math.round(N * (1 - Math.pow(1 - dessin, 2)));
        trait.current.setAttribute("points", pts.slice(0, Math.max(2, n + 1)).join(" "));
        trait.current.style.opacity = String(k > 0.85 ? Math.max(0, 1 - (k - 0.85) / 0.15) : 1);
      }
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => {
      cancelAnimationFrame(raf);
      trait.current?.setAttribute("points", "");
      rideau.current?.setAttribute("width", "0");
    };
  }, [visible]);

  return (
    <div
      aria-hidden={!visible}
      role={visible ? "status" : undefined}
      aria-label={visible ? "Chargement" : undefined}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-white/85 transition-opacity duration-200 ${visible ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <style>{`.chargement-a{fill:none;stroke:#4f6b57;stroke-width:1.2;stroke-dasharray:500;stroke-dashoffset:500}.chargement-on .chargement-a{animation:chargement-trace 1.2s linear forwards}@keyframes chargement-trace{to{stroke-dashoffset:0}}`}</style>
      <svg viewBox="0 0 140 140" width="180" height="180" className={visible ? "chargement-on" : ""} style={{ overflow: "visible" }} aria-hidden="true">
        <defs>
          <clipPath id="chargement-revele">
            <rect ref={rideau} x="0" y="0" width="0" height="140" />
          </clipPath>
        </defs>
        <path ref={modele} d={COEUR} fill="none" stroke="none" />
        <g clipPath="url(#chargement-revele)">
          <text x="70" y="92" textAnchor="middle" fill="#4f6b57" style={{ fontFamily: "var(--font-playfair)", fontWeight: 700, fontSize: 64 }}>A</text>
        </g>
        {visible && (
          <text className="chargement-a" x="70" y="92" textAnchor="middle" style={{ fontFamily: "var(--font-playfair)", fontWeight: 700, fontSize: 64 }}>A</text>
        )}
        <polyline ref={trait} fill="none" stroke="#a85a38" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" points="" />
      </svg>
    </div>
  );
}
