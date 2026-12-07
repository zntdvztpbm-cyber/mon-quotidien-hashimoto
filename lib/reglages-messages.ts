// Réglages de la messagerie, gardés sur l'appareil (comme la musique de l'accueil).
export const SONNERIES = [
  { id: "douce", label: "Douce" },
  { id: "carillon", label: "Carillon" },
  { id: "goutte", label: "Goutte d’eau" },
  { id: "clochette", label: "Clochette" },
  { id: "aucune", label: "Aucune" },
] as const;

export const FONDS = [
  { id: "creme", label: "Crème", style: { background: "#faf6ef" } },
  { id: "sauge", label: "Sauge", style: { background: "#e6ece6" } },
  { id: "terracotta", label: "Terracotta", style: { background: "#f6e9e2" } },
  { id: "blanc", label: "Blanc", style: { background: "#ffffff" } },
  {
    id: "points",
    label: "Petits points",
    style: { backgroundColor: "#faf6ef", backgroundImage: "radial-gradient(#4f6b5722 1.5px, transparent 1.5px)", backgroundSize: "18px 18px" },
  },
  {
    id: "feuilles",
    label: "Feuillage",
    style: {
      backgroundColor: "#f1f4ef",
      backgroundImage:
        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cpath d='M15 40c0-10 8-18 18-18-1 10-8 18-18 18zM33 22l-18 18' fill='none' stroke='%234f6b57' stroke-opacity='.18' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E\")",
    },
  },
] as const;

export const CLE_SONNERIE = "alliee-sonnerie";
export const CLE_FOND = "alliee-fond-discussion";

// Safari n'autorise le son qu'après un toucher : le lecteur est préparé au premier contact avec l'écran.
let lecteur: AudioContext | null = null;
export function preparerSon() {
  const AC = (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!lecteur) lecteur = new AC();
  if (lecteur.state === "suspended") lecteur.resume().catch(() => {});
  return lecteur;
}

// Sonneries courtes jouées par le téléphone (créées par l'appli, aucun son extérieur).
export function jouerSonnerie(id: string) {
  if (id === "aucune") return;
  const c = preparerSon();
  if (!c) return;
  const notes: [number, number, number][] =
    id === "carillon" ? [[784, 0, 0.5], [988, 0.15, 0.5], [1175, 0.3, 0.7]]
    : id === "goutte" ? [[1400, 0, 0.12], [900, 0.06, 0.25]]
    : id === "clochette" ? [[1568, 0, 0.9], [2093, 0.02, 0.6]]
    : [[523, 0, 0.45], [659, 0.18, 0.6]];
  for (const [f, t, d] of notes) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = id === "goutte" ? "sine" : "triangle";
    o.frequency.setValueAtTime(f, c.currentTime + t);
    if (id === "goutte") o.frequency.exponentialRampToValueAtTime(f * 0.6, c.currentTime + t + d);
    g.gain.setValueAtTime(0.0001, c.currentTime + t);
    g.gain.exponentialRampToValueAtTime(0.25, c.currentTime + t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t + d);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + t);
    o.stop(c.currentTime + t + d + 0.05);
  }
}
