"use client";
// Écran d'attente : voile blanc, le A d'Alliée s'écrit et se colore, puis un cœur terracotta part du pied du A,
// l'entoure et s'arrête un peu après la pointe du bas. Il s'affiche quand on envoie un formulaire (enregistrer,
// se connecter, s'inscrire), et reste le temps que l'animation se termine. Pas pour les changements d'onglet.
import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const COEUR = "M95 91 C101 92 107 89 107 83 C107 77 99 76 99 82 C99 88 113 88 121 74 C131 56 129 30 111 21 C95 13 80 21 72 35 C65 21 50 13 34 19 C14 27 9 52 21 72 C33 92 55 110 70 124 C80 115 89 104 95 91";

// Durées de l'animation : le A s'écrit (1 s), puis le cœur se trace (1,6 s) ; le voile reste au moins jusqu'à la fin du cœur.
const DUREE_A = 1.0;
const DUREE_COEUR = 1.6;
const DUREE_MIN = (DUREE_A + DUREE_COEUR) * 1000 + 300;

// Sur iPhone, un simple blur() ne suffit pas toujours à baisser le clavier quand rien n'a été touché :
// on passe un instant les champs en lecture seule, ce qui force Safari à le ranger.
export function rangerClavier() {
  const champs = Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea"));
  const dejaLectureSeule = champs.map((c) => c.readOnly);
  champs.forEach((c) => (c.readOnly = true));
  (document.activeElement as HTMLElement | null)?.blur?.();
  champs.forEach((c) => c.blur());
  window.setTimeout(() => champs.forEach((c, i) => (c.readOnly = dejaLectureSeule[i])), 300);
}

export default function Chargement() {
  const [visible, setVisible] = useState(false);
  const enCours = useRef(0);
  const debutVoile = useRef(0);
  const arme = useRef(0);
  const fermeture = useRef<number | null>(null);
  const modele = useRef<SVGPathElement>(null);
  const trait = useRef<SVGPolylineElement>(null);
  const rideau = useRef<SVGRectElement>(null);
  const chemin = usePathname();
  const params = useSearchParams();
  // Adresse affichée : quand une action redirige, le voile attend que la nouvelle page soit vraiment affichée.
  const adresse = `${chemin}?${params?.toString() ?? ""}`;
  const adresseRef = useRef(adresse);
  adresseRef.current = adresse;
  const attenteDepuis = useRef<string | null>(null);
  const secours = useRef<number | null>(null);

  const montrer = () => {
    enCours.current++;
    // Le clavier se range dès que le chargement commence (ex. connexion lancée par le remplissage automatique de Safari).
    rangerClavier();
    if (fermeture.current !== null) { clearTimeout(fermeture.current); fermeture.current = null; }
    setVisible((v) => {
      if (!v) debutVoile.current = performance.now();
      return true;
    });
  };
  // Le voile part quand tout est fini, mais jamais avant la fin du tracé du cœur.
  const fermerQuandPossible = () => {
    if (enCours.current > 0) return;
    if (attenteDepuis.current !== null) {
      if (attenteDepuis.current === adresseRef.current) return;
      attenteDepuis.current = null;
      if (secours.current !== null) { clearTimeout(secours.current); secours.current = null; }
    }
    const reste = Math.max(0, debutVoile.current + DUREE_MIN - performance.now());
    if (fermeture.current !== null) clearTimeout(fermeture.current);
    fermeture.current = window.setTimeout(() => { fermeture.current = null; if (enCours.current === 0) setVisible(false); }, reste);
  };

  // Nouvelle page après un enregistrement (redirection) : on laisse l'animation se terminer.
  useEffect(() => { if (visible) fermerQuandPossible(); }, [chemin, params]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Un formulaire vient d'être envoyé (enregistrer, se connecter, s'inscrire) : la prochaine action serveur affiche le voile.
    // Un formulaire marqué data-sans-chargement (ex. « Garder mon plan », qui ouvre directement Stripe) n'affiche pas le voile.
    const envoi = (e: Event) => { if ((e.target as HTMLElement | null)?.closest?.("[data-sans-chargement]")) return; arme.current = Date.now() + 2000; };
    const original = window.fetch;
    window.fetch = async (...args: Parameters<typeof fetch>) => {
      const init = args[1];
      const entetes = new Headers(init?.headers ?? (args[0] instanceof Request ? args[0].headers : undefined));
      if (!entetes.has("Next-Action") || Date.now() > arme.current) return original(...args);
      arme.current = 0;
      montrer();
      try {
        const reponse = await original(...args);
        // Redirection vers une autre page (connexion, déconnexion, enregistrement) : le voile reste jusqu'à son affichage.
        if (reponse.headers.get("x-action-redirect")) {
          attenteDepuis.current = adresseRef.current;
          if (secours.current !== null) clearTimeout(secours.current);
          secours.current = window.setTimeout(() => { attenteDepuis.current = null; secours.current = null; fermerQuandPossible(); }, 10000);
        }
        return reponse;
      } finally {
        enCours.current = Math.max(0, enCours.current - 1);
        fermerQuandPossible();
      }
    };
    const retour = () => { enCours.current = 0; setVisible(false); };
    // Une page peut demander le voile elle-même (ex. vérification d'un paiement) : événements « alliee:chargement ».
    const demande = (e: Event) => {
      if ((e as CustomEvent<boolean>).detail) montrer();
      else { enCours.current = Math.max(0, enCours.current - 1); fermerQuandPossible(); }
    };
    window.addEventListener("alliee:chargement", demande);
    document.addEventListener("submit", envoi, true);
    window.addEventListener("pageshow", retour);
    return () => {
      document.removeEventListener("submit", envoi, true);
      window.removeEventListener("pageshow", retour);
      window.removeEventListener("alliee:chargement", demande);
      window.fetch = original;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Les pages qui ont leur propre animation (l'accueil) attendent que le voile soit parti pour la commencer.
  useEffect(() => {
    const w = window as unknown as { __allieeVoile?: boolean };
    w.__allieeVoile = visible;
    // Derrière le voile transparent, l'ancienne page s'efface ; la nouvelle n'apparaît qu'une fois le voile parti.
    if (visible) document.documentElement.dataset.voile = "1";
    else delete document.documentElement.dataset.voile;
    if (!visible) window.dispatchEvent(new Event("alliee:voile-parti"));
  }, [visible]);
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
      rideau.current?.setAttribute("width", String(Math.round(36 + 68 * Math.min(1, e / DUREE_A))));
      if (e > DUREE_A && trait.current) {
        // Premier tour : 1,6 s de tracé puis le cœur reste ; si l'attente continue, il s'efface et se redessine.
        const cycle = DUREE_COEUR / 0.65;
        const k = ((e - DUREE_A) % cycle) / cycle;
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
      id="voile-chargement"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-white/85 ${visible ? "" : "pointer-events-none invisible"}`}
    >
      <style>{`.chargement-a{fill:none;stroke:#4f6b57;stroke-width:1.2;stroke-dasharray:500;stroke-dashoffset:500}.chargement-on .chargement-a{animation:chargement-trace 1s linear forwards}@keyframes chargement-trace{to{stroke-dashoffset:0}}`}</style>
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
