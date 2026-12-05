// @ts-nocheck
// Outils du scanner : chargement de la bibliothèque de lecture et styles des résultats.
const SOURCES = [
  "https://unpkg.com/@zxing/library@0.21.3",
  "https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js",
];

export function charger(i = 0) {
  return new Promise((ok, ko) => {
    if (window.ZXing) return ok(window.ZXing);
    const s = document.createElement("script");
    s.src = SOURCES[i];
    s.onload = () => (window.ZXing ? ok(window.ZXing) : ko(new Error("zxing")));
    s.onerror = () => (i + 1 < SOURCES.length ? charger(i + 1).then(ok, ko) : ko(new Error("zxing")));
    document.head.appendChild(s);
  });
}

export const titres = {
  v: "Rien à signaler",
  o: "À vérifier ou en petite quantité",
  r: "À éviter ou à limiter fortement",
  "?": "Je ne peux pas conclure",
};
export const cartes = {
  v: "border-green-700/40 bg-green-50",
  o: "border-amber-600/50 bg-amber-50",
  r: "border-red-700/40 bg-red-50",
  "?": "border-brun/30 bg-white",
};
export const icones = { v: "✓", o: "!", r: "✕", "?": "?" };
