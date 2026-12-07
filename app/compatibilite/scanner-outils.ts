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

// Ouvre la caméra et lit le code-barres le plus vite possible : image recadrée, détecteur natif si Safari l'a,
// sinon ZXing, deux tailles d'image en alternance. Renvoie une fonction pour tout arrêter.
export async function lancer(v, onTrouve) {
  const Z = await charger();
  const hints = new Map();
  hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]);
  const flux = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
    audio: false,
  });
  let vivant = true;
  const stop = () => {
    vivant = false;
    flux.getTracks().forEach((t) => t.stop());
  };
  v.srcObject = flux;
  await v.play();
  let natif = null;
  try {
    if ("BarcodeDetector" in window) natif = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
  } catch (e) {}
  const mf = new Z.MultiFormatReader();
  mf.setHints(hints);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let n = 0;
  // Un code n'est accepté que s'il est lu deux fois de suite à l'identique : évite les erreurs de lecture
  // (code plié, de biais ou à la verticale) qui donnaient un faux numéro.
  let dernier = null;
  const boucle = async () => {
    if (!vivant) return;
    if (v.videoWidth) {
      const sw = v.videoWidth;
      const sh = v.videoHeight * 0.6;
      const w = n++ % 2 === 0 ? 800 : 1280;
      canvas.width = w;
      canvas.height = Math.round((w * sh) / sw);
      ctx.drawImage(v, 0, (v.videoHeight - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);
      let texte = null;
      if (natif) {
        try {
          const r = await natif.detect(canvas);
          if (r && r[0]) texte = r[0].rawValue;
        } catch (e) {}
      }
      if (!texte) {
        try {
          const img = new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(canvas)));
          texte = mf.decodeWithState(img).getText();
        } catch (e) {}
      }
      if (texte && texte !== dernier) {
        dernier = texte;
        texte = null;
      }
      if (texte && vivant) {
        stop();
        onTrouve(texte);
        return;
      }
    }
    if (vivant) setTimeout(boucle, 30);
  };
  boucle();
  return stop;
}
