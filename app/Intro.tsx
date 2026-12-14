"use client";
// Écran d'entrée : le nom s'écrit et se colore, puis les maladies défilent en haut (une à la fois, en plusieurs
// polices, tailles et verts) pendant que les boutons se dessinent à l'encre. Musique douce générée sur place, au toucher.
import { useEffect, useRef, useState } from "react";
import { Anton, Caveat, Abril_Fatface, Space_Mono, Montserrat, Lora, Pacifico, Playfair_Display } from "next/font/google";

const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--i-anton" });
const caveat = Caveat({ subsets: ["latin"], weight: "700", variable: "--i-caveat" });
const abril = Abril_Fatface({ subsets: ["latin"], weight: "400", variable: "--i-abril" });
const mono = Space_Mono({ subsets: ["latin"], weight: "700", variable: "--i-mono" });
const montserrat = Montserrat({ subsets: ["latin"], weight: ["200", "900"], variable: "--i-montserrat" });
const lora = Lora({ subsets: ["latin"], style: "italic", weight: "400", variable: "--i-lora" });
const pacifico = Pacifico({ subsets: ["latin"], weight: "400", variable: "--i-pacifico" });
const playfairItalique = Playfair_Display({ subsets: ["latin"], style: "italic", weight: "700", variable: "--i-playfair" });
const policesClasses = [anton, caveat, abril, mono, montserrat, lora, pacifico, playfairItalique].map((p) => p.variable).join(" ");

const MALADIES = ["Hashimoto", "Basedow", "Maladie cœliaque", "Intestin irritable", "Maladie de Crohn", "Rectocolite hémorragique", "SOPK", "Diabète de type 1", "Diabète de type 2", "Lupus", "Polyarthrite rhumatoïde", "Psoriasis", "Rhumatisme psoriasique"];

type Style = { f: string; c: string; o: string; t: number };
const STYLES: Style[] = [
  { f: "font-family:var(--i-anton);text-transform:uppercase", c: "#ffffff", o: "3px 3px 0 rgba(0,0,0,.35)", t: 50 },
  { f: "font-family:var(--i-caveat);font-weight:700", c: "#c4d8bf", o: "0 2px 6px rgba(0,0,0,.4)", t: 38 },
  { f: "font-family:var(--i-montserrat);font-weight:200;text-transform:uppercase;letter-spacing:4px", c: "#dfe9da", o: "none", t: 18 },
  { f: "font-family:var(--i-abril)", c: "#a9c3a6", o: "-2px -2px 0 rgba(255,255,255,.2),3px 3px 0 rgba(0,0,0,.3)", t: 42 },
  { f: "font-family:var(--i-mono);font-weight:700;text-transform:uppercase", c: "#eef3ec", o: "none", t: 16 },
  { f: "font-family:var(--i-playfair);font-style:italic;font-weight:700", c: "#ffffff", o: "0 4px 12px rgba(0,0,0,.4)", t: 36 },
  { f: "font-family:var(--i-pacifico)", c: "#8aa98b", o: "2px 2px 0 #1f3326", t: 28 },
  { f: "font-family:var(--i-montserrat);font-weight:900;text-transform:uppercase", c: "#c4d8bf", o: "3px 3px 0 rgba(0,0,0,.3)", t: 30 },
  { f: "font-family:var(--i-lora);font-style:italic", c: "#dfe9da", o: "none", t: 24 },
];
const VERTICAUX = [
  { f: "font-family:var(--i-anton);text-transform:uppercase;letter-spacing:2px", c: "#ffffff", o: "3px 3px 0 rgba(0,0,0,.35)" },
  { f: "font-family:var(--i-caveat);font-weight:700", c: "#c4d8bf", o: "0 2px 6px rgba(0,0,0,.4)" },
  { f: "font-family:var(--i-abril)", c: "#dfe9da", o: "2px 2px 0 rgba(0,0,0,.3)" },
  { f: "font-family:var(--i-montserrat);font-weight:900;text-transform:uppercase", c: "#a9c3a6", o: "none" },
];
const ALIGNEMENTS = [0.1, 0.85, 0.3, 0.6];

// Compose une boucle d'environ 19 s (nappe d'accords, clochettes, souffle de vent, chant d'oiseau) et la rend en WAV :
// lue par une balise audio, elle passe aussi quand l'iPhone est en mode silencieux.
async function composerMusique(): Promise<string> {
  const SR = 22050, DUREE = 19.2;
  const W = window as unknown as { OfflineAudioContext?: typeof OfflineAudioContext; webkitOfflineAudioContext?: typeof OfflineAudioContext };
  const O = W.OfflineAudioContext ?? W.webkitOfflineAudioContext;
  if (!O) throw new Error("audio");
  const c = new O(1, Math.round(SR * DUREE), SR);
  const sortie = c.createGain();
  sortie.gain.value = 0.9;
  sortie.connect(c.destination);
  const accords = [[261.63, 329.63, 392.0, 493.88], [220.0, 261.63, 329.63, 392.0], [174.61, 220.0, 261.63, 329.63], [196.0, 246.94, 293.66, 392.0]];
  const penta = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  accords.forEach((ac, k) => {
    const t = k * 4.8;
    ac.forEach((f) =>
      [0, 4].forEach((det) => {
        const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
        o.type = "triangle"; o.frequency.value = f / 2; o.detune.value = det;
        lp.type = "lowpass"; lp.frequency.value = 900;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 2); g.gain.linearRampToValueAtTime(0, t + 5.6);
        o.connect(lp); lp.connect(g); g.connect(sortie); o.start(t); o.stop(Math.min(DUREE, t + 5.7));
      })
    );
    [0.6, 1.9, 3.3].forEach((dt, j) => {
      const tt = t + dt, o = c.createOscillator(), g = c.createGain();
      o.type = "sine"; o.frequency.value = penta[(k * 2 + j * 3) % penta.length];
      g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(0.09, tt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, tt + 2.6);
      o.connect(g); g.connect(sortie); o.start(tt); o.stop(tt + 2.7);
    });
    if (k % 2 === 0)
      [2.4, 2.62].forEach((dt) => {
        const tt = t + dt, o = c.createOscillator(), g = c.createGain(), base = 2900;
        o.type = "sine"; o.frequency.setValueAtTime(base, tt); o.frequency.exponentialRampToValueAtTime(base * 1.35, tt + 0.07); o.frequency.exponentialRampToValueAtTime(base * 0.9, tt + 0.14);
        g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(0.02, tt + 0.02); g.gain.linearRampToValueAtTime(0, tt + 0.15);
        o.connect(g); g.connect(sortie); o.start(tt); o.stop(tt + 0.2);
      });
  });
  const n = Math.round(SR * DUREE), bb = c.createBuffer(1, n, SR), dd = bb.getChannelData(0);
  let dernier = 0;
  for (let k = 0; k < n; k++) { dernier = (dernier + 0.02 * (Math.random() * 2 - 1)) / 1.02; dd[k] = dernier * 3; }
  const src = c.createBufferSource(); src.buffer = bb;
  const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 500;
  const g = c.createGain(); g.gain.value = 0.07;
  src.connect(lp); lp.connect(g); g.connect(sortie); src.start(0);
  const buf = await c.startRendering();

  const d = buf.getChannelData(0), ab = new ArrayBuffer(44 + d.length * 2), v = new DataView(ab);
  const e = (o: number, s: string) => { for (let k = 0; k < s.length; k++) v.setUint8(o + k, s.charCodeAt(k)); };
  e(0, "RIFF"); v.setUint32(4, 36 + d.length * 2, true); e(8, "WAVE"); e(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); e(36, "data"); v.setUint32(40, d.length * 2, true);
  for (let k = 0; k < d.length; k++) v.setInt16(44 + k * 2, Math.max(-1, Math.min(1, d[k])) * 32767, true);
  return URL.createObjectURL(new Blob([ab], { type: "audio/wav" }));
}

export default function Intro() {
  const collage = useRef<HTMLDivElement>(null);
  const rideau = useRef<SVGRectElement>(null);
  const lecteur = useRef<HTMLAudioElement>(null);
  const [etape, setEtape] = useState(0); // 0 : rien, 1 : nom qui s'écrit, 2 : maladies et boutons
  // « son » : ce que la personne veut (activé par défaut, sauf si elle l'a coupé une fois). Safari n'autorise la lecture
  // qu'après un premier toucher : la musique démarre donc au premier contact avec l'écran.
  const [son, setSon] = useState(true);
  const voulu = useRef(true);

  useEffect(() => {
    try {
      if (localStorage.getItem("alliee-son") === "off") { voulu.current = false; setSon(false); }
    } catch {}
    const lancer = (e: Event) => {
      const a = lecteur.current;
      if ((e.target as Element | null)?.closest?.("[data-son]")) return;
      if (!voulu.current || !a || !a.src || !a.paused) return;
      a.play().then(retirer).catch(() => {});
    };
    const types = ["pointerup", "touchend", "click", "keydown"];
    const retirer = () => types.forEach((t) => document.removeEventListener(t, lancer, true));
    types.forEach((t) => document.addEventListener(t, lancer, true));
    return retirer;
  }, []);

  useEffect(() => {
    let raf = 0, boucle = 0, i = 0;
    const minuteurs: number[] = [];
    const zone = collage.current!;
    const mesure = document.createElement("span");
    zone.appendChild(mesure);
    const taille = (nom: string, f: string, px: number) => {
      mesure.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;line-height:1;font-size:${px}px;${f}`;
      mesure.textContent = nom;
      return [mesure.offsetWidth, mesure.offsetHeight];
    };
    const echap = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

    function dessiner(nom: string, dec: number) {
      const L = zone.clientWidth, H = zone.clientHeight;
      const marge = 46, LMAX = L - 2 * marge, n = 4;
      // Sur iPad et ordinateur, la zone est plus grande : les noms grandissent avec elle.
      const echelle = Math.min(2.2, Math.max(1, Math.min(L, H) / 420));
      const lignes = Array.from({ length: n }, (_, k) => {
        const st = STYLES[(k * 2 + dec) % STYLES.length];
        let px = Math.round(st.t * echelle);
        let [w, h] = taille(nom, st.f, px);
        if (w > LMAX) { px = Math.floor((px * LMAX) / w); [w, h] = taille(nom, st.f, px); }
        return { st, px, w, h };
      });
      const total = lignes.reduce((a, l) => a + l.h, 0);
      const ecart = Math.max(2, (H - total) / (n + 1));
      let y = ecart, html = "";
      lignes.forEach((l, k) => {
        const x = Math.round(marge + (LMAX - l.w) * ALIGNEMENTS[(k + dec) % ALIGNEMENTS.length]);
        html += `<span style="position:absolute;white-space:nowrap;line-height:1;left:${x}px;top:${Math.round(y)}px;font-size:${l.px}px;color:${l.st.c};text-shadow:${l.st.o};${l.st.f}">${echap(nom)}</span>`;
        y += l.h + ecart;
      });
      [[6, 0], [L - 42, 1]].forEach(([x, k]) => {
        const v = VERTICAUX[(dec + k * 2) % VERTICAUX.length];
        let px = Math.round(30 * echelle);
        let [w] = taille(nom, v.f, px);
        const place = k === 0 ? H - 20 : H - 76;
        if (w > place) { px = Math.floor((px * place) / w); [w] = taille(nom, v.f, px); }
        const haut = k === 0 ? H - 10 : Math.round(66 + w);
        html += `<span style="position:absolute;white-space:nowrap;line-height:1;left:${x}px;top:${haut}px;font-size:${px}px;color:${v.c};text-shadow:${v.o};transform:rotate(-90deg);transform-origin:0 0;${v.f}">${echap(nom)}</span>`;
      });
      zone.innerHTML = html;
      zone.appendChild(mesure);
    }

    // Après une déconnexion, l'écran de chargement (le A et le cœur) se termine d'abord ; l'animation commence ensuite.
    const voile = () =>
      (window as unknown as { __allieeVoile?: boolean }).__allieeVoile
        ? new Promise<void>((ok) => window.addEventListener("alliee:voile-parti", () => ok(), { once: true }))
        : Promise.resolve();
    Promise.all([document.fonts?.ready ?? Promise.resolve(), voile()]).then(() => {
      dessiner(MALADIES[0], 0);
      setEtape(1);
      const debut = performance.now();
      const pas = (t: number) => {
        const p = Math.min(1, (t - debut) / 3000);
        rideau.current?.setAttribute("width", String(Math.round(300 * p)));
        if (p < 1) raf = requestAnimationFrame(pas);
      };
      raf = requestAnimationFrame(pas);
      minuteurs.push(
        window.setTimeout(() => {
          setEtape(2);
          boucle = window.setInterval(() => {
            zone.style.opacity = "0";
            minuteurs.push(window.setTimeout(() => { i++; dessiner(MALADIES[i % MALADIES.length], i); zone.style.opacity = "1"; }, 800));
          }, 2800);
        }, 2100)
      );
    });
    composerMusique().then((url) => { if (lecteur.current) lecteur.current.src = url; }).catch(() => {});
    return () => { cancelAnimationFrame(raf); clearInterval(boucle); minuteurs.forEach(clearTimeout); };
  }, []);

  function basculerSon() {
    const a = lecteur.current;
    const memoriser = (v: string) => { try { localStorage.setItem("alliee-son", v); } catch {} };
    if (voulu.current) {
      voulu.current = false; setSon(false); memoriser("off");
      a?.pause();
      return;
    }
    voulu.current = true; setSon(true); memoriser("on");
    if (a?.src) a.play().catch(() => {});
  }

  return (
    <section className={`intro relative mx-auto h-[100svh] max-w-xl overflow-hidden bg-white md:max-w-none ${policesClasses}`} data-etape={etape}>
      <style>{`
.intro .haut{opacity:0;transition:opacity .6s ease;-webkit-mask-image:linear-gradient(to bottom,#000 83%,transparent 100%);mask-image:linear-gradient(to bottom,#000 83%,transparent 100%)}
.intro[data-etape="2"] .haut{opacity:1}
.intro .c1{stroke-dasharray:2000;stroke-dashoffset:2000}
.intro .c2{stroke-dasharray:1600;stroke-dashoffset:1600}
.intro[data-etape="1"] .c1,.intro[data-etape="1"] .c2,.intro[data-etape="2"] .c1,.intro[data-etape="2"] .c2{animation:intro-ecrire 3s linear forwards}
.intro .contour{stroke-dasharray:100;stroke-dashoffset:100}
.intro .encre{clip-path:inset(0 100% 0 0);filter:blur(6px);opacity:0}
.intro .lib{opacity:0}
.intro[data-etape="2"] .contour{animation:intro-ecrire 1.1s ease-out forwards}
.intro[data-etape="2"] .b .contour{animation-delay:.25s}
.intro[data-etape="2"] .encre{animation:intro-encre 1s .7s ease-out forwards}
.intro[data-etape="2"] .lib{animation:intro-voir .5s 1.2s ease forwards}
.intro[data-etape="2"] .b .lib{animation-delay:1.45s}
@keyframes intro-ecrire{to{stroke-dashoffset:0}}
@keyframes intro-encre{0%{opacity:.4;clip-path:inset(0 100% 0 0);filter:blur(6px)}60%{opacity:.9;filter:blur(2px)}100%{opacity:1;clip-path:inset(0 0 0 0);filter:blur(0)}}
@keyframes intro-voir{to{opacity:1}}
@media (min-width:768px){.intro [data-son]{color:#4f6b57}.intro .haut{-webkit-mask-image:none;mask-image:none;bottom:0;right:50%;height:auto}.intro .collage{height:100%}.intro .logo{left:75%;top:28%;width:40%;max-width:440px}.intro .boutons{bottom:auto!important;top:58%;left:calc(50% + 4rem);right:4rem;max-width:30rem;margin-left:auto;margin-right:auto}}
@media (prefers-reduced-motion:reduce){.intro *{animation-duration:.01s!important;animation-delay:0s!important;transition:none!important}}
`}</style>

      <div className="haut absolute inset-x-0 top-0 h-[68%] overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[rgba(47,74,54,0.82)]" />
        <div ref={collage} className="collage absolute inset-x-0 top-0 h-[81%] overflow-hidden transition-opacity duration-700" />
      </div>

      <button
        type="button"
        data-son
        onClick={basculerSon}
        aria-label={son ? "Couper la musique" : "Activer la musique"}
        aria-pressed={son}
        className={`absolute right-3 z-10 flex h-11 w-11 items-center justify-center transition-colors duration-700 ${etape === 2 ? "text-white" : "text-sauge"}`}
        style={{ top: "max(1rem, env(safe-area-inset-top))" }}
      >
        <svg viewBox="0 0 24 24" className="h-7 w-7 drop-shadow" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9z" />
          {son ? <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" /> : <path d="m16 9 5 6m0-6-5 6" />}
        </svg>
      </button>
      <audio ref={lecteur} loop playsInline preload="auto" />

      <svg className="logo absolute left-1/2 top-[56%] w-full max-w-[340px] -translate-x-1/2" viewBox="0 0 300 110" role="img" aria-label="Alliée, ton alliée au quotidien">
        <defs>
          <clipPath id="intro-revele">
            <rect ref={rideau} x="0" y="0" width="0" height="110" />
          </clipPath>
        </defs>
        <g clipPath="url(#intro-revele)">
          <text x="150" y="56" textAnchor="middle" fill="#4f6b57" style={{ fontFamily: "var(--font-playfair)", fontWeight: 700, fontSize: 58 }}>Alliée</text>
          <text x="150" y="90" textAnchor="middle" fill="#2e2622" style={{ fontFamily: "var(--font-opensans)", fontSize: 18 }}>ton alliée au quotidien</text>
        </g>
        <text className="c1" x="150" y="56" textAnchor="middle" fill="none" stroke="#4f6b57" strokeWidth="1.2" style={{ fontFamily: "var(--font-playfair)", fontWeight: 700, fontSize: 58 }}>Alliée</text>
        <text className="c2" x="150" y="90" textAnchor="middle" fill="none" stroke="#4f6b57" strokeWidth="0.7" style={{ fontFamily: "var(--font-opensans)", fontSize: 18 }}>ton alliée au quotidien</text>
      </svg>

      <div className="boutons absolute inset-x-4 space-y-3" style={{ bottom: "max(1.75rem, env(safe-area-inset-bottom))" }}>
        <a href="/connexion" className="relative block rounded-full py-4 text-center text-lg font-semibold">
          <span className="encre absolute inset-0 rounded-full bg-sauge" />
          <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <rect className="contour" x="0" y="0" width="100%" height="100%" rx="28" fill="none" stroke="#4f6b57" strokeWidth="2" pathLength={100} />
          </svg>
          <span className="lib relative text-white">Se connecter</span>
        </a>
        <a href="/inscription" className="b relative block rounded-full bg-white py-4 text-center text-lg font-semibold">
          <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <rect className="contour" x="0" y="0" width="100%" height="100%" rx="28" fill="none" stroke="#4f6b57" strokeWidth="2" pathLength={100} />
          </svg>
          <span className="lib relative text-[#2f4a36]">S&rsquo;inscrire</span>
        </a>
      </div>
    </section>
  );
}
