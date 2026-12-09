"use client";

import { useActionState, useCallback, useEffect, useMemo, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import Verrou, { FenetreAcces } from "../Verrou";
import CoucheMembres from "./CoucheMembres";
import Suggestions from "./Suggestions";
import ModifierLieu from "./ModifierLieu";
import { CUISINES_CHOIX, REGIMES_LIEUX, TYPES_LIEUX, compter, correspondType, type Lieu } from "@/lib/lieux";
import { ajouterLieu, chargerAvis, enregistrerCuisine, enregistrerInstagram, signalerRegime, supprimerLieu, envoyerAvis, envoyerPhoto, supprimerAvis, type Avis } from "./actions";

const SAUGE = "#4f6b57";
const BRUN = "#2e2622";
const TERRACOTTA = "#a85a38";
// À partir de ce zoom, les vrais lieux sont chargés et regroupés à l'écran quand ils se chevauchent.
const ZOOM_MIN = 9;
// Au-delà de ce zoom, chaque lieu a sa bulle, sans regroupement.
const ZOOM_SANS_GROUPE = 15;

// Icônes dessinées au trait, une par type de lieu (affichées tant qu'il n'y a pas de photo).
const ICONES: Record<string, string> = {
  restaurant: '<path d="M7 3v8a2 2 0 0 0 2 2v8M7 3v5M11 3v5M9 3v5M16 21V3c2.5 1 3.5 4 3.5 7s-1.5 4-3.5 4"/>',
  pizzeria: '<path d="M12 21L3.5 6.5C8.5 3.5 15.5 3.5 20.5 6.5L12 21zM5 9c4.5-2.2 9.5-2.2 14 0"/><circle cx="10" cy="11" r="1"/><circle cx="14" cy="13.5" r="1"/>',
  cafe: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3"/>',
  bar: '<path d="M5 4h14l-7 8-7-8zM12 12v8M8 20h8"/>',
  boulangerie: '<path d="M3 15c0-4.5 4-8 9-8s9 3.5 9 8c0 1.5-1 2-2 2H5c-1 0-2-.5-2-2zM9 8l1.5 9M15 8l-1.5 9"/>',
  patisserie: '<path d="M4 20h16M5 20v-6h14v6M5 14c0-2 1.5-3 3.5-3h7c2 0 3.5 1 3.5 3M12 11V7M12 7c-1 0-1.5-1-1-2l1-2 1 2c.5 1 0 2-1 2z"/>',
  "boulangerie-patisserie": '<path d="M3 15c0-4.5 4-8 9-8s9 3.5 9 8c0 1.5-1 2-2 2H5c-1 0-2-.5-2-2zM9 8l1.5 9M15 8l-1.5 9"/>',
  glacier: '<path d="M8 11l4 10 4-10M7 11a5 5 0 0 1 10 0z"/>',
  burger: '<path d="M4 10a8 5 0 0 1 16 0zM4 13h16M5 16h14a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/>',
  rapide: '<path d="M5 8h14l-1.2 12H6.2zM9 8V6.5a3 3 0 0 1 6 0V8"/>',
  bol: '<path d="M3 11h18a9 9 0 0 1-18 0zM9 20.5h6M6 11c0-2 1.4-3 2.8-3 1.4 0 1.8 1 3.2 1s1.8-2 3.6-2S18 8.6 18 11"/>',
  sushi: '<ellipse cx="12" cy="8.5" rx="8" ry="3.5"/><ellipse cx="12" cy="8.5" rx="3.2" ry="1.4"/><path d="M4 8.5v6c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5v-6"/>',
  asie: '<path d="M3 12h18a9 9 0 0 1-18 0zM9 21h6M13.5 3L10 12M19.5 4l-6.5 8"/>',
  sandwich: '<path d="M4 18L12 4l8 14zM7 13h10"/>',
};

// L'icône suit la cuisine quand elle est connue (un bol pour les poke bowls, pas un burger).
const ICONE_CUISINE: [RegExp, string][] = [
  [/poke|salade|healthy|vegan|végétarienne/, "bol"],
  [/sushi|japonaise/, "sushi"],
  [/ramen|nouilles|chinoise|vietnamienne|thaïlandaise|coréenne|asiatique/, "asie"],
  [/pizza|italienne/, "pizzeria"],
  [/burger|américaine/, "burger"],
  [/kebab|sandwich|bagel|turque/, "sandwich"],
];
function iconeDe(l: Lieu) {
  if (["restaurant", "rapide", "pizzeria"].includes(l.type) && l.cuisine?.length) {
    const texte = l.cuisine.join(" ").toLowerCase();
    for (const [motif, cle] of ICONE_CUISINE) if (motif.test(texte)) return cle;
  }
  return l.type;
}
const icone = (type: string, couleur: string) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="${couleur}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONES[type] ?? ICONES.restaurant}</svg>`;

// Bulle en forme de repère de carte, avec la photo de la devanture (ou l'icône) au milieu.
function bulle(l: Lieu) {
  const cent = Object.values(l.regimes).includes("100");
  const couleur = cent ? BRUN : SAUGE;
  const el = document.createElement("button");
  el.type = "button";
  el.setAttribute("aria-label", l.nom);
  el.style.cssText = "width:46px;height:56px;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))";
  const contour = l.avis?.soucis ? TERRACOTTA : couleur;
  const milieu = l.photo
    ? `<img src="${l.photo}" alt="" style="width:100%;height:100%;object-fit:cover" loading="lazy"/>`
    : `<span style="display:flex;width:100%;height:100%;align-items:center;justify-content:center">${icone(iconeDe(l), couleur)}</span>`;
  // Le bouton lui-même garde le positionnement de la carte (position absolue) : on n'y touche pas,
  // sinon les repères glissent quand on zoome. Le contenu est placé dans un bloc intérieur.
  el.innerHTML = `<span style="position:relative;display:block;width:46px;height:56px"><svg viewBox="0 0 46 56" width="46" height="56" style="position:absolute;inset:0"><path d="M23 55C23 55 3 33 3 21a20 20 0 0 1 40 0c0 12-20 34-20 34z" fill="${contour}"/></svg><span style="position:absolute;left:6px;top:4px;width:34px;height:34px;border-radius:50%;overflow:hidden;background:#fff">${milieu}</span></span>`;
  return el;
}

const puce = (actif: boolean) =>
  `rounded-full border px-3 py-1.5 text-sm ${actif ? "border-sauge bg-sauge text-white" : "border-sauge/40 bg-white text-sauge"}`;
const nomType = (id: string) => TYPES_LIEUX.find((t) => t.id === id)?.label ?? "Lieu";
// Horaires OpenStreetMap (« Mo-Sa 11:00-21:30 ») en français.
const JOURS: Record<string, string> = { Mo: "lun", Tu: "mar", We: "mer", Th: "jeu", Fr: "ven", Sa: "sam", Su: "dim", PH: "fériés" };
const horairesFr = (h: string) =>
  h
    .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g, (j) => JOURS[j])
    .replace(/\boff\b/g, "fermé")
    .replace(/(\d\d):(\d\d)/g, "$1h$2")
    .replace(/;\s*/g, " · ");
// Ville d'une adresse OpenStreetMap (« 9 Rue En-Gondeau, 34000 Montpellier » → « Montpellier »).
const villeDe = (adresse?: string) => adresse?.match(/\d{5}\s+([^,]+)$/)?.[1] ?? "";
const nomRegime = (id: string) => REGIMES_LIEUX.find((r) => r.id === id)?.label ?? id;

function Etoiles({ note }: { note: number }) {
  return (
    <span aria-label={`${note} sur 5`} className="text-terracotta">
      {"★★★★★".slice(0, Math.round(note))}
      <span className="text-brun/20">{"★★★★★".slice(Math.round(note))}</span>
    </span>
  );
}

export default function Carte({ abonne, regimesProfil, pseudo }: { abonne: boolean; regimesProfil: string[]; pseudo: string }) {
  // Sans abonnement : les bulles et les lieux restent visibles, mais les toucher ouvre la fenêtre d'accès complet.
  const [payer, setPayer] = useState(false);
  const [voirMembres, setVoirMembres] = useState(false);
  const libre = useRef(abonne);
  libre.current = abonne;
  const boite = useRef<HTMLDivElement>(null);
  const carte = useRef<maplibregl.Map | null>(null);
  const marqueurs = useRef<maplibregl.Marker[]>([]);
  const repere = useRef<maplibregl.Marker | null>(null);
  const modeAjout = useRef(false);

  const [lieux, setLieux] = useState<Lieu[]>([]);
  const [grappes, setGrappes] = useState<{ lat: number; lon: number; c: Record<string, number> }[]>([]);
  const [etat, setEtat] = useState<"zoom" | "chargement" | "ok" | "erreur">("zoom");
  const [choisi, setChoisi] = useState<Lieu | null>(null);
  // Fiche ouverte directement en mode « Modifier » (depuis la bannière « déjà sur la carte »).
  const [modifierFiche, setModifierFiche] = useState(false);
  // Seuls les régimes du profil sont proposés ; sans régime enregistré, on montre tout.
  const regimesProposes = useMemo(() => {
    const miens = REGIMES_LIEUX.filter((r) => regimesProfil.includes(r.id));
    return miens.length ? miens : REGIMES_LIEUX;
  }, [regimesProfil]);
  const [filtreRegimes, setFiltreRegimes] = useState<string[]>(() =>
    REGIMES_LIEUX.filter((r) => regimesProfil.includes(r.id)).map((r) => r.id),
  );
  const [vue, setVue] = useState<[number, number, number, number] | null>(null);
  // Les régimes choisis sont envoyés au serveur, qui ne renvoie que les lieux utiles (réponse plus légère).
  const regimesRef = useRef(filtreRegimes);
  useEffect(() => {
    if (regimesRef.current.join() === filtreRegimes.join()) return;
    regimesRef.current = filtreRegimes;
    carte.current?.fire("moveend");
  }, [filtreRegimes]);
  const [filtreTypes, setFiltreTypes] = useState<string[]>([]);
  const [specialises, setSpecialises] = useState(false);
  const [recherche, setRecherche] = useState("");
  const [message, setMessage] = useState("");
  const [ajout, setAjout] = useState<{ lat: number; lon: number } | null | "attente">(null);
  const [rafraichir, setRafraichir] = useState(0);
  // Établissement à plusieurs adresses : le formulaire d'ajout reprend son nom, son type et ses régimes.
  const [modele, setModele] = useState<Lieu | null>(null);
  // Après un ajout (lieu, avis, photo…) : on vide la mémoire et on contourne le cache du serveur.
  const viderMemoire = useRef<() => void>(() => {});
  const version = useRef(0);

  // --- Carte
  useEffect(() => {
    if (!boite.current || carte.current) return;
    const m = new maplibregl.Map({
      container: boite.current,
      style: "https://tiles.openfreemap.org/styles/positron",
      center: [2.5, 46.6],
      zoom: 4.3,
      attributionControl: { compact: true },
    });
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    carte.current = m;

    let minuteur: ReturnType<typeof setTimeout> | undefined;
    let requete: AbortController | undefined;
    let essais = 0;

    // Mémoire des lieux par carré de 0,1° (pour les régimes choisis) : ce qui a déjà été chargé
    // s'affiche tout de suite, sans attendre le serveur.
    const memoire = new Map<string, Lieu[]>();
    let regimesMemoire = regimesRef.current.join();
    viderMemoire.current = () => memoire.clear();
    const casesDe = (s: number, w: number, n: number, e: number) => {
      const liste: string[] = [];
      for (let i = Math.floor(s * 10); i <= Math.floor(n * 10); i++) for (let j = Math.floor(w * 10); j <= Math.floor(e * 10); j++) liste.push(`${i}_${j}`);
      return liste;
    };
    const depuisMemoire = (cles: string[]) => cles.flatMap((c) => memoire.get(c) ?? []);
    const zoneEcran = (marge: number) => {
      const b = m.getBounds();
      const dLat = (b.getNorth() - b.getSouth()) * marge;
      const dLon = (b.getEast() - b.getWest()) * marge;
      return [Math.max(b.getSouth() - dLat, -85), Math.max(b.getWest() - dLon, -180), Math.min(b.getNorth() + dLat, 85), Math.min(b.getEast() + dLon, 180)] as const;
    };
    // Charge les carrés manquants en une seule demande, puis les range dans la mémoire.
    const remplir = async (cles: string[], signal: AbortSignal) => {
      const manquants = cles.filter((c) => !memoire.has(c));
      if (!manquants.length) return { indisponible: false };
      const is = manquants.map((c) => +c.split("_")[0]);
      const js = manquants.map((c) => +c.split("_")[1]);
      const zone = [Math.min(...is) / 10, Math.min(...js) / 10, (Math.max(...is) + 1) / 10, (Math.max(...js) + 1) / 10].map((x) => +x.toFixed(1));
      const r = await fetch(`/api/lieux?bbox=${zone.join(",")}&regimes=${encodeURIComponent(regimesRef.current.join(","))}${version.current ? `&v=${version.current}` : ""}`, { signal });
      const json = (await r.json()) as { lieux?: Lieu[]; indisponible?: boolean; tropLarge?: boolean; manquantes?: string[] };
      if (json.tropLarge || !json.lieux) return { indisponible: false };
      const absentes = new Set(json.manquantes ?? []);
      const parCase = new Map<string, Lieu[]>();
      for (const l of json.lieux) {
        const c = `${Math.floor(l.lat * 10)}_${Math.floor(l.lon * 10)}`;
        parCase.set(c, [...(parCase.get(c) ?? []), l]);
      }
      // Les zones que le serveur n'avait pas encore ne sont pas gardées : on les redemandera.
      for (const c of manquants) if (!absentes.has(c)) memoire.set(c, parCase.get(c) ?? []);
      return { indisponible: absentes.size > 0 };
    };
    // Dès qu'on passe le seuil de zoom (même pendant le geste), on affiche ce qui est déjà en mémoire.
    let detaille = false;
    m.on("zoom", () => {
      const avant = detaille;
      detaille = m.getZoom() >= ZOOM_MIN;
      if (detaille && !avant) {
        const [s, w, n, e] = zoneEcran(0.2);
        const deja = depuisMemoire(casesDe(s, w, n, e));
        if (deja.length) {
          setGrappes([]);
          setLieux(deja);
          setEtat("ok");
        }
      }
    });

    const charger = () => {
      clearTimeout(minuteur);
      minuteur = setTimeout(async () => {
        const b = m.getBounds();
        requete?.abort();
        requete = new AbortController();
        if (regimesRef.current.join() !== regimesMemoire) {
          memoire.clear();
          regimesMemoire = regimesRef.current.join();
        }
        // Carte dézoomée : des bulles avec le nombre de lieux de chaque grande zone.
        const z = m.getZoom();
        if (z < ZOOM_MIN) {
          const pas = z < 3 ? 8 : z < 4.5 ? 3 : z < 6 ? 1 : z < 7.5 ? 0.4 : z < 9 ? 0.2 : 0.1;
          const arrondi = (x: number, haut: boolean) => (haut ? Math.ceil(x / pas) : Math.floor(x / pas)) * pas;
          const zone = [arrondi(Math.max(b.getSouth(), -85), false), arrondi(Math.max(b.getWest(), -180), false), arrondi(Math.min(b.getNorth(), 85), true), arrondi(Math.min(b.getEast(), 180), true)];
          try {
            const r = await fetch(`/api/lieux?pas=${pas}&bbox=${zone.map((x) => +x.toFixed(2)).join(",")}`, { signal: requete.signal });
            const json = (await r.json()) as { grappes?: typeof grappes };
            setLieux([]);
            setGrappes(json.grappes ?? []);
            setEtat("zoom");
            // Préparation : juste avant le seuil, on charge déjà les lieux de l'écran en arrière-plan,
            // pour qu'ils apparaissent tout de suite quand on zoome.
            if (z >= ZOOM_MIN - 1) {
              const [s, w, n, e] = zoneEcran(0);
              const cles = casesDe(s, w, n, e);
              if (cles.length <= 250) await remplir(cles, requete.signal).catch(() => {});
            }
          } catch (e) {
            if ((e as Error).name !== "AbortError") setEtat("erreur");
          }
          return;
        }
        // Zoom détaillé : on montre tout de suite ce qui est en mémoire, puis on complète.
        // Marge autour de l'écran : grande quand on est près, petite quand on voit toute une ville.
        const [s, w, n, e] = zoneEcran(z >= 12 ? 0.75 : 0.2);
        const cles = casesDe(s, w, n, e);
        const deja = depuisMemoire(cles);
        setGrappes([]);
        if (deja.length) {
          setLieux(deja);
          setEtat("ok");
        } else setEtat("chargement");
        try {
          const { indisponible } = await remplir(cles, requete.signal);
          const tous = depuisMemoire(cles);
          setLieux(tous);
          setEtat("ok");
          // Serveurs OpenStreetMap saturés : on réessaie tout seul, deux fois au plus.
          if (indisponible && essais < 2) {
            essais++;
            minuteur = setTimeout(() => charger(), 6000);
          } else if (!indisponible) essais = 0;
        } catch (e) {
          if ((e as Error).name !== "AbortError") setEtat("erreur");
        }
      }, 120);
    };
    m.on("moveend", () => {
      const b = m.getBounds();
      setVue([b.getSouth(), b.getWest(), b.getNorth(), b.getEast()]);
      charger();
    });
    // Premier affichage, avant même la localisation.
    m.once("load", () => m.fire("moveend"));
    // À l'ouverture : on se place directement là où se trouve la personne.
    navigator.geolocation?.getCurrentPosition(
      (p) => m.jumpTo({ center: [p.coords.longitude, p.coords.latitude], zoom: 14 }),
      () => setMessage("Autorise la localisation pour arriver directement autour de toi, ou cherche ta ville."),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
    m.on("click", (e) => {
      if (!modeAjout.current) return;
      const pos = { lat: e.lngLat.lat, lon: e.lngLat.lng };
      repere.current?.remove();
      repere.current = new maplibregl.Marker({ color: TERRACOTTA }).setLngLat([pos.lon, pos.lat]).addTo(m);
      setAjout(pos);
    });
    return () => {
      clearTimeout(minuteur);
      m.remove();
      carte.current = null;
    };
  }, []);

  // Relance le chargement (après l'ajout d'un lieu ou d'un avis).
  useEffect(() => {
    if (!rafraichir) return;
    version.current = rafraichir;
    viderMemoire.current();
    carte.current?.fire("moveend");
  }, [rafraichir]);

  const visibles = useMemo(
    () =>
      lieux.filter((l) => {
        if (filtreTypes.length && !correspondType(l.type, filtreTypes)) return false;
        const regs = filtreRegimes.length ? filtreRegimes : Object.keys(l.regimes);
        return regs.some((r) => l.regimes[r] && (!specialises || l.regimes[r] === "100"));
      }),
    [lieux, filtreRegimes, filtreTypes, specialises],
  );

  const dansLaVue = useMemo(
    () => (vue ? visibles.filter((l) => l.lat >= vue[0] && l.lat <= vue[2] && l.lon >= vue[1] && l.lon <= vue[3]).length : visibles.length),
    [visibles, vue],
  );

  // --- Marqueurs
  useEffect(() => {
    const m = carte.current;
    if (!m) return;
    marqueurs.current.forEach((x) => x.remove());
    if (grappes.length) {
      marqueurs.current = grappes.flatMap((g) => {
        const n = compter(g.c, filtreRegimes, filtreTypes, specialises);
        if (!n) return [];
        const taille = Math.round(Math.min(64, 30 + Math.log10(n) * 14));
        const el = document.createElement("button");
        el.type = "button";
        el.setAttribute("aria-label", `${n} lieux, zoomer`);
        el.textContent = n >= 1000 ? `${Math.round(n / 100) / 10}k`.replace(".", ",") : String(n);
        el.style.cssText = `width:${taille}px;height:${taille}px;border-radius:50%;background:${SAUGE};color:#fff;font-weight:600;font-size:${taille > 44 ? 15 : 13}px;border:3px solid rgba(255,255,255,.9);box-shadow:0 2px 6px rgba(0,0,0,.3);cursor:pointer;padding:0`;
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          if (!libre.current) return setPayer(true);
          const zz = m.getZoom();
          m.flyTo({ center: [g.lon, g.lat], zoom: zz < 6 ? zz + 3 : Math.max(ZOOM_MIN + 1, zz + 2) });
        });
        return [new maplibregl.Marker({ element: el }).setLngLat([g.lon, g.lat]).addTo(m)];
      });
      return;
    }
    // Regroupement à l'écran : les lieux qui se chevauchent forment une bulle avec leur nombre,
    // placée exactement au milieu de ces lieux. Un lieu seul garde sa propre bulle.
    const z = m.getZoom();
    const groupes: Lieu[][] = [];
    if (z < ZOOM_SANS_GROUPE) {
      // Chaque lieu rejoint le groupe le plus proche à moins de 50 pixels, sinon il en crée un.
      const centres: { x: number; y: number; g: Lieu[] }[] = [];
      for (const l of visibles) {
        const p = m.project([l.lon, l.lat]);
        let meilleur: (typeof centres)[number] | null = null;
        let distance = 50;
        for (const c of centres) {
          const d = Math.hypot(c.x - p.x, c.y - p.y);
          if (d < distance) {
            distance = d;
            meilleur = c;
          }
        }
        if (meilleur) {
          meilleur.g.push(l);
          const k = meilleur.g.length;
          meilleur.x += (p.x - meilleur.x) / k;
          meilleur.y += (p.y - meilleur.y) / k;
        } else centres.push({ x: p.x, y: p.y, g: [l] });
      }
      for (const c of centres) groupes.push(c.g);
    } else for (const l of visibles) groupes.push([l]);
    const nombres = groupes.filter((g) => g.length > 1).map((g) => {
      const lat = g.reduce((a, l) => a + l.lat, 0) / g.length;
      const lon = g.reduce((a, l) => a + l.lon, 0) / g.length;
      const n = g.length;
      const taille = Math.round(Math.min(60, 30 + Math.log10(n) * 14));
      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", `${n} lieux, zoomer`);
      el.textContent = String(n);
      el.style.cssText = `width:${taille}px;height:${taille}px;border-radius:50%;background:${SAUGE};color:#fff;font-weight:600;font-size:13px;border:3px solid rgba(255,255,255,.9);box-shadow:0 2px 6px rgba(0,0,0,.3);cursor:pointer;padding:0`;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!libre.current) return setPayer(true);
        // Zoom juste assez pour séparer ces lieux.
        const lats = g.map((l) => l.lat);
        const lons = g.map((l) => l.lon);
        // (au moins 2 niveaux de zoom de plus, sinon la bulle semble ne rien faire).
        const camera = m.cameraForBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], { padding: 60 });
        const zoom = Math.min(18, Math.max(m.getZoom() + 2, camera?.zoom ?? 0));
        m.flyTo({ center: [lon, lat], zoom, duration: 700 });
      });
      return new maplibregl.Marker({ element: el }).setLngLat([lon, lat]).addTo(m);
    });
    const seuls = groupes.filter((g) => g.length === 1).map((g) => g[0]);
    marqueurs.current = [...nombres, ...seuls.map((l) => {
      const el = bulle(l);
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!libre.current) return setPayer(true);
        // 1. La carte remonte en haut de l'écran, 2. on zoome sur le lieu (placé dans le haut de la carte),
        // 3. une fois le zoom terminé, la fiche s'ouvre en dessous : le repère reste visible au-dessus.
        const haut = m.getContainer().getBoundingClientRect().top + window.scrollY - 8;
        window.scrollTo({ top: haut, behavior: "smooth" });
        let ouvert = false;
        const ouvrir = () => {
          if (ouvert) return;
          ouvert = true;
          setChoisi(l);
        };
        m.once("moveend", () => setTimeout(ouvrir, 150));
        setTimeout(ouvrir, 2500);
        m.flyTo({
          center: [l.lon, l.lat],
          zoom: Math.max(m.getZoom(), 18),
          duration: 1200,
          padding: { top: 0, bottom: Math.round(m.getContainer().clientHeight * 0.55), left: 0, right: 0 },
        });
      });
      return new maplibregl.Marker({ element: el, anchor: "bottom" }).setLngLat([l.lon, l.lat]).addTo(m);
    })];
  }, [visibles, grappes, filtreRegimes, filtreTypes, specialises, vue]);

  useEffect(() => {
    // Fiche ouverte : la page derrière ne défile plus.
    document.body.style.overflow = choisi ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [choisi]);

  async function chercher(e: React.FormEvent) {
    e.preventDefault();
    if (!recherche.trim()) return;
    setMessage("");
    autour.current = null;
    const r = await fetch(`/api/ville?q=${encodeURIComponent(recherche)}`).then((x) => x.json());
    if (!r.trouve) return setMessage("Je ne trouve pas ce lieu. Essaie avec le nom de la ville.");
    const [w, s, e2, n] = r.bbox as number[];
    // Changement de ville : on y va directement, sans longue animation, pour que les lieux arrivent vite.
    if (n - s > 0.05 || e2 - w > 0.05) carte.current?.jumpTo({ center: [r.lon, r.lat], zoom: 13 });
    else carte.current?.fitBounds([[w, s], [e2, n]], { maxZoom: 16, padding: 20, duration: 400 });
  }

  // « Autour de moi » : on garde la position, pour y revenir en passant des lieux aux membres.
  const autour = useRef<[number, number] | null>(null);
  function basculerVue(membres: boolean) {
    setVoirMembres(membres);
    const m = carte.current;
    if (!m) return;
    if (autour.current) m.flyTo({ center: autour.current, zoom: 14, duration: 600 });
    else if (m.getZoom() > 11) m.easeTo({ zoom: 11, duration: 600 });
  }

  function autourDeMoi() {
    setMessage("");
    if (!navigator.geolocation) return setMessage("Ton téléphone ne permet pas de te localiser.");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        autour.current = [p.coords.longitude, p.coords.latitude];
        carte.current?.flyTo({ center: autour.current, zoom: 14 });
      },
      () => setMessage("Je n'ai pas accès à ta position. Tu peux chercher ta ville à la place."),
      { enableHighAccuracy: false, timeout: 10000 },
    );
  }

  function commencerAjout() {
    modeAjout.current = true;
    setChoisi(null);
    setAjout("attente");
    if ((carte.current?.getZoom() ?? 0) < 14) setMessage("Zoome sur la rue du lieu, puis touche la carte à son emplacement.");
  }
  function finirAjout() {
    setModele(null);
    modeAjout.current = false;
    repere.current?.remove();
    repere.current = null;
    setAjout(null);
    setMessage("");
  }

  const ouvrirPaiement = useCallback(() => setPayer(true), []);
  const centreCarte = useCallback(() => {
    const c = carte.current?.getCenter();
    return c ? { lat: c.lat, lon: c.lng } : null;
  }, []);
  const bascule = (liste: string[], id: string) => (liste.includes(id) ? liste.filter((x) => x !== id) : [...liste, id]);

  return (
    <div className="mt-5">
      <form onSubmit={chercher} className="flex gap-2">
        <input
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Une ville, une adresse…"
          aria-label="Chercher une ville"
          className="min-w-0 flex-1 rounded-2xl border border-sauge/40 bg-white px-4 py-3 text-lg"
        />
        <button className="rounded-2xl bg-sauge px-4 py-3 font-semibold text-white">Chercher</button>
      </form>
      <button type="button" onClick={autourDeMoi} className="mt-2 text-sm font-semibold text-sauge underline">
        Autour de moi
      </button>
      {message && <p className="mt-2 text-sm text-terracotta">{message}</p>}

      <div role="group" aria-label="Afficher sur la carte" className="mt-3 grid grid-cols-2 rounded-full border border-sauge/40 bg-white p-1">
        <button type="button" aria-pressed={!voirMembres} onClick={() => basculerVue(false)} className={`rounded-full py-2 font-semibold ${!voirMembres ? "bg-sauge text-white" : "text-sauge"}`}>
          Les lieux
        </button>
        <button type="button" aria-pressed={voirMembres} onClick={() => basculerVue(true)} className={`rounded-full py-2 font-semibold ${voirMembres ? "bg-terracotta text-white" : "text-sauge"}`}>
          Voir les membres
        </button>
      </div>

      <div className={`relative mt-3 overflow-hidden rounded-2xl border border-sauge/30 ${voirMembres ? "membres-actifs" : ""}`}>
        <div ref={boite} className="h-[58vh] min-h-[320px] w-full bg-creme" />
        {ajout === "attente" && (
          <p className="absolute inset-x-3 top-3 rounded-xl bg-white/95 px-3 py-2 text-sm font-semibold shadow">
            Touche la carte à l&rsquo;endroit du lieu.
          </p>
        )}
        <CoucheMembres carte={carte} actif={voirMembres} abonne={abonne} payer={ouvrirPaiement} />
        {!voirMembres && etat !== "ok" && !(etat === "zoom" && grappes.length) && ajout !== "attente" && (
          <p className="pointer-events-none absolute inset-x-3 bottom-3 rounded-xl bg-white/95 px-3 py-2 text-sm shadow">
            {etat === "zoom" && !grappes.length && "Zoome sur une ville, ou cherche-la, pour voir les lieux."}
            {etat === "chargement" && "Je cherche les lieux autour…"}
            {etat === "erreur" && "Les serveurs d'OpenStreetMap sont chargés. Je réessaie…"}
          </p>
        )}
      </div>

      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-brun/70">
        <span><span className="mr-1 inline-block h-3 w-3 rounded-full align-middle" style={{ background: SAUGE }} />Propose des options</span>
        <span><span className="mr-1 inline-block h-3 w-3 rounded-full align-middle" style={{ background: BRUN }} />100 % spécialisé</span>
        <span><span className="mr-1 inline-block h-3 w-3 rounded-full align-middle" style={{ background: TERRACOTTA }} />Souci signalé dans un avis</span>
      </p>

      <div className="mt-4">
        <p className="font-semibold">Régimes</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {regimesProposes.map((r) => (
            <button key={r.id} type="button" className={puce(filtreRegimes.includes(r.id))} onClick={() => setFiltreRegimes((x) => bascule(x, r.id))}>
              {r.label}
            </button>
          ))}
        </div>
        <label className="mt-3 flex items-center gap-2">
          <input type="checkbox" checked={specialises} onChange={(e) => setSpecialises(e.target.checked)} className="h-5 w-5 accent-sauge" />
          Seulement les lieux 100 % spécialisés
        </label>
        <p className="mt-3 font-semibold">Lieux</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {TYPES_LIEUX.map((t) => (
            <button key={t.id} type="button" className={puce(filtreTypes.includes(t.id))} onClick={() => setFiltreTypes((x) => bascule(x, t.id))}>
              {t.pluriel}
            </button>
          ))}
        </div>
        {etat === "zoom" && !!grappes.length && (
          <p className="mt-3 text-sm text-brun/70">Le chiffre indique le nombre de lieux dans la zone. Touche une bulle pour zoomer.</p>
        )}
        {etat === "ok" && (
          <p className="mt-3 text-sm text-brun/70">
            {dansLaVue
              ? `${dansLaVue} lieu${dansLaVue > 1 ? "x" : ""} sur la carte.`
              : visibles.length
                ? "Aucun lieu sur cette partie de la carte. Dézoome un peu pour voir ceux d'à côté."
                : "Aucun lieu avec ces filtres ici. Dézoome un peu, ou ajoute un lieu que tu connais."}
          </p>
        )}
      </div>

      {payer && <FenetreAcces fermer={() => setPayer(false)} />}

      {choisi && (
        <FicheLieu
          key={choisi.cle}
          lieu={choisi}
          abonne={abonne}
          pseudo={pseudo}
          modifierAuDepart={modifierFiche}
          fermer={() => (setChoisi(null), setModifierFiche(false))}
          apres={() => setRafraichir((x) => x + 1)}
          autreAdresse={(l) => {
            commencerAjout();
            setModele(l);
            setTimeout(() => document.getElementById("form-lieu")?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
          }}
        />
      )}

      <div className="mt-6">
        {ajout === null ? (
          <Verrou actif={!abonne}>
            <button type="button" onClick={commencerAjout} className="w-full rounded-2xl border border-sauge px-4 py-3 font-semibold text-sauge">
              Ajouter un lieu qui manque
            </button>
          </Verrou>
        ) : (
          <FormLieu
            key={modele?.cle ?? "nouveau"}
            modele={modele}
            position={ajout === "attente" ? null : ajout}
            existants={lieux}
            centre={centreCarte}
            ouvrir={(l, modif) => {
              finirAjout();
              setModifierFiche(!!modif);
              setChoisi(l);
            }}
            placer={(pos) => {
              const m = carte.current;
              if (!m) return;
              repere.current?.remove();
              repere.current = new maplibregl.Marker({ color: TERRACOTTA }).setLngLat([pos.lon, pos.lat]).addTo(m);
              setAjout(pos);
              setMessage("");
              m.flyTo({ center: [pos.lon, pos.lat], zoom: 17 });
            }}
            annuler={finirAjout}
            fini={() => {
              finirAjout();
              setRafraichir((x) => x + 1);
            }}
          />
        )}
      </div>

      <p className="mt-6 text-xs leading-relaxed text-brun/60">
        Les lieux viennent d&rsquo;OpenStreetMap et des membres d&rsquo;Alliée. Les informations peuvent changer : vérifie toujours
        auprès du lieu, surtout pour une allergie ou une maladie cœliaque.
      </p>
    </div>
  );
}

function FicheLieu({
  lieu,
  abonne,
  pseudo,
  fermer,
  apres,
  autreAdresse,
  modifierAuDepart = false,
}: {
  lieu: Lieu;
  abonne: boolean;
  pseudo: string;
  modifierAuDepart?: boolean;
  fermer: () => void;
  apres: () => void;
  autreAdresse: (l: Lieu) => void;
}) {
  const [avis, setAvis] = useState<Avis[] | null>(null);
  const [ecrire, setEcrire] = useState(false);
  const [photo, setPhoto] = useState(lieu.photo);
  const [regimesLieu, setRegimesLieu] = useState(lieu.regimes);
  // Fiche affichée (mise à jour tout de suite après « Modifier cet établissement »).
  const [vue, setVue] = useState(lieu);
  const [modifier, setModifier] = useState(modifierAuDepart && abonne);
  useEffect(() => {
    if (modifierAuDepart) setTimeout(() => document.getElementById("form-modifier")?.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
  }, [modifierAuDepart]);
  const [msgModif, setMsgModif] = useState("");
  // Ouvert ou fermé maintenant, d'après les horaires d'OpenStreetMap (bibliothèque chargée seulement ici).
  const [statut, setStatut] = useState<{ ouvert: boolean; texte: string } | null>(null);
  useEffect(() => {
    if (!lieu.horaires) return;
    let actif = true;
    import("opening_hours")
      .then(({ default: OpeningHours }) => {
        const oh = new OpeningHours(lieu.horaires!, null);
        const maintenant = new Date();
        if (oh.getUnknown(maintenant)) return;
        const ouvert = oh.getState(maintenant);
        const prochain = oh.getNextChange(maintenant);
        const heure = (d: Date) => d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", "h");
        const memeJour = (d: Date) => d.toDateString() === maintenant.toDateString();
        const demain = new Date(maintenant.getTime() + 86400000);
        const quand = (d: Date) =>
          memeJour(d) ? `à ${heure(d)}` : d.toDateString() === demain.toDateString() ? `demain à ${heure(d)}` : `${d.toLocaleDateString("fr-FR", { weekday: "long" })} à ${heure(d)}`;
        const texte = ouvert
          ? prochain ? `Ouvert · ferme ${quand(prochain)}` : "Ouvert"
          : prochain ? `Fermé · ouvre ${quand(prochain)}` : "Fermé";
        if (actif) setStatut({ ouvert, texte });
      })
      .catch(() => {});
    return () => {
      actif = false;
    };
  }, [lieu.horaires]);
  const [precision, setPrecision] = useState(lieu.precision);
  const [completer, setCompleter] = useState(false);
  const [retrait, setRetrait] = useState<"" | "confirmer" | string>("");
  // Type de cuisine : celui d'OpenStreetMap, sinon celui qu'un membre a indiqué.
  const [cuisine, setCuisine] = useState(lieu.cuisine?.length ? lieu.cuisine.join(", ") : null);
  const [msgCuisine, setMsgCuisine] = useState("");
  async function choisirCuisine(valeur: string) {
    if (!valeur) return;
    const r = await enregistrerCuisine(lieu.cle, valeur);
    setMsgCuisine(r.message);
    if (r.ok) {
      setCuisine(valeur);
      apres();
    }
  }
  const [instagram, setInstagram] = useState(lieu.instagram);
  const [saisieInsta, setSaisieInsta] = useState<string | null>(null);
  const [msgInsta, setMsgInsta] = useState("");

  async function validerInsta(e: React.FormEvent) {
    e.preventDefault();
    const r = await enregistrerInstagram(lieu.cle, saisieInsta ?? "");
    setMsgInsta(r.message);
    if (r.ok) {
      setInstagram(r.instagram);
      setSaisieInsta(null);
      apres();
    }
  }
  const [envoi, setEnvoi] = useState("");

  async function choisirPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0];
    e.target.value = "";
    if (!fichier) return;
    setEnvoi("Envoi de la photo…");
    try {
      const image = await createImageBitmap(fichier);
      const echelle = Math.min(1, 900 / Math.max(image.width, image.height));
      const toile = document.createElement("canvas");
      toile.width = Math.round(image.width * echelle);
      toile.height = Math.round(image.height * echelle);
      toile.getContext("2d")!.drawImage(image, 0, 0, toile.width, toile.height);
      const blob = await new Promise<Blob | null>((ok) => toile.toBlob(ok, "image/jpeg", 0.8));
      if (!blob) throw new Error();
      const f = new FormData();
      f.set("lieu", lieu.cle);
      f.set("photo", new File([blob], "devanture.jpg", { type: "image/jpeg" }));
      const r = await envoyerPhoto(f);
      setEnvoi(r.message);
      if (r.ok && r.url) {
        setPhoto(r.url);
        apres();
      }
    } catch {
      setEnvoi("La photo n'a pas pu être lue. Essaie avec une autre.");
    }
  }
  const recharger = () => chargerAvis(lieu.cle).then(setAvis, () => setAvis([]));
  useEffect(() => {
    recharger();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lieu.cle]);

  const soucis = avis?.filter((a) => a.souci).length ?? 0;
  const moyenne = avis?.length ? Math.round((avis.reduce((s, a) => s + a.note, 0) / avis.length) * 10) / 10 : 0;
  const itineraire = `https://maps.apple.com/?daddr=${lieu.lat},${lieu.lon}`;

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end" onClick={fermer}>
    <section
      id="fiche-lieu"
      role="dialog"
      aria-modal="true"
      aria-label={lieu.nom}
      onClick={(e) => e.stopPropagation()}
      className="mx-auto max-h-[58vh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-3xl bg-white px-5 pb-10 pt-5 shadow-[0_-8px_30px_rgba(0,0,0,0.18)]"
    >
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt={`Devanture de ${lieu.nom}`} className="-mx-5 -mt-5 mb-4 h-52 w-[calc(100%+2.5rem)] max-w-none rounded-t-3xl object-cover" />
      )}
      <div className="flex items-start justify-between gap-3">
        <div>
          {vue.type !== "rapide" && <p className="text-sm text-brun/60">{nomType(vue.type)}</p>}
          <h2 className="font-titre text-xl font-semibold">{vue.nom}</h2>
        </div>
        <button type="button" onClick={fermer} aria-label="Fermer" className="rounded-full px-2 text-2xl leading-none text-brun/50">
          ×
        </button>
      </div>
      {vue.type === "rapide" ? (
        // Fast-food : c'est ce que tout le monde reconnaît (McDonald's, Burger King…).
        <p className="mt-1 text-lg text-brun/80">
          Fast-food{cuisine && !/^burgers?$/.test(cuisine) ? `, ${cuisine.replace(/^burgers?, |, burgers?$/, "")}` : ""}
        </p>
      ) : cuisine ? (
        <p className="mt-1 text-lg text-brun/80">Cuisine {cuisine}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        {Object.entries(regimesLieu).map(([r, n]) => (
          <span key={r} className={`rounded-full px-3 py-1 text-sm font-semibold ${n === "100" ? "bg-brun text-white" : "bg-sauge/10 text-sauge"}`}>
            {n === "100" ? nomRegime(r) : `Option ${nomRegime(r).toLowerCase()}`}
          </span>
        ))}
      </div>
      {precision && <p className="mt-3 rounded-xl bg-sauge/10 px-4 py-2 leading-relaxed">{precision}</p>}
      {lieu.description && <p className="mt-3 leading-relaxed text-brun/80">{lieu.description}</p>}

      {vue.adresse && <p className="mt-4">{vue.adresse}</p>}
      {statut && (
        <p className={`mt-3 font-semibold ${statut.ouvert ? "text-sauge" : "text-terracotta"}`}>
          <span className={`mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle ${statut.ouvert ? "bg-sauge" : "bg-terracotta"}`} />
          {statut.texte}
        </p>
      )}
      {lieu.horaires && <p className="mt-1 text-sm text-brun/70">Horaires : {horairesFr(lieu.horaires)}</p>}
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-semibold">
        <a href={itineraire} target="_blank" rel="noreferrer" className="text-sauge underline">Itinéraire</a>
        {vue.site && <a href={vue.site.startsWith("http") ? vue.site : "https://" + vue.site} target="_blank" rel="noreferrer" className="text-sauge underline">Site</a>}
        {vue.tel && <a href={`tel:${vue.tel.split(";")[0].replace(/\s/g, "")}`} className="text-sauge underline">Appeler</a>}
        {instagram && (
          <a href={`https://www.instagram.com/${instagram}/`} target="_blank" rel="noreferrer" className="text-sauge underline">
            Instagram @{instagram}
          </a>
        )}
      </p>


      {modifier ? (
        <ModifierLieu
          lieu={{ ...vue, regimes: regimesLieu }}
          cuisine={cuisine}
          instagram={instagram}
          precision={precision}
          photo={photo}
          choisirPhoto={choisirPhoto}
          envoiPhoto={envoi}
          autreAdresse={() => autreAdresse(vue)}
          annuler={() => setModifier(false)}
          fini={(f) => {
            setVue((v) => ({ ...v, nom: f.nom, type: f.type, adresse: f.adresse ?? v.adresse, site: f.site ?? v.site, tel: f.tel ?? v.tel }));
            if (f.cuisine) setCuisine(f.cuisine);
            setInstagram(f.instagram ?? undefined);
            setRegimesLieu(f.regimes);
            setPrecision(f.precision ?? undefined);
            setModifier(false);
            setMsgModif("Merci, la fiche est mise à jour pour tout le monde.");
            apres();
          }}
        />
      ) : (
        <Verrou actif={!abonne}>
          <button type="button" onClick={() => (setModifier(true), setMsgModif(""))} className="mt-4 flex items-center gap-2 rounded-2xl border border-sauge px-4 py-2 font-semibold text-sauge">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />
            </svg>
            Modifier cet établissement
          </button>
        </Verrou>
      )}
      {msgModif && <p className="mt-2 text-sm text-sauge">{msgModif}</p>}

      <h3 className="mt-5 font-semibold">Avis des membres</h3>
      {avis === null && <p className="mt-1 text-sm text-brun/60">Chargement…</p>}
      {avis?.length === 0 && <p className="mt-1 text-sm text-brun/70">Pas encore d&rsquo;avis. Sois la première à partager ton expérience.</p>}
      {!!avis?.length && (
        <p className="mt-1">
          <Etoiles note={moyenne} /> <span className="text-sm text-brun/70">{moyenne.toString().replace(".", ",")} sur 5, {avis.length} avis</span>
        </p>
      )}
      {soucis > 0 && (
        <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-relaxed">
          <strong>Attention :</strong> {soucis === 1 ? "1 membre signale" : `${soucis} membres signalent`} un souci avec son régime ici
          (contamination croisée ou erreur). Lis les avis et précise bien tes besoins en commandant.
        </p>
      )}
      <ul className="mt-3 space-y-3">
        {avis?.map((a) => (
          <li key={a.id} className="rounded-xl bg-creme px-4 py-3">
            <p className="flex flex-wrap items-center gap-x-2">
              {a.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={a.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
              ) : (
                <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-sauge/15 text-sm font-semibold text-sauge">
                  {a.pseudo.slice(0, 1).toUpperCase()}
                </span>
              )}
              <strong>{a.pseudo}</strong> <Etoiles note={a.note} /> <span className="text-xs text-brun/60">{a.date}</span>
            </p>
            {!!a.regimes.length && <p className="text-xs text-brun/60">Testé en : {a.regimes.map(nomRegime).join(", ")}</p>}
            {a.souci && <p className="mt-1 text-sm font-semibold text-terracotta">A eu un souci avec son régime</p>}
            <p className="mt-1 whitespace-pre-line leading-relaxed">{a.texte}</p>
            {a.mien && (
              <button type="button" onClick={() => supprimerAvis(a.id).then(() => (recharger(), apres()))} className="mt-1 text-xs text-brun/60 underline">
                Supprimer mon avis
              </button>
            )}
          </li>
        ))}
      </ul>

      {ecrire ? (
        <FormAvis lieu={lieu} pseudo={pseudo} fini={() => (setEcrire(false), recharger(), apres())} annuler={() => setEcrire(false)} />
      ) : (
        <Verrou actif={!abonne}>
          <button type="button" onClick={() => setEcrire(true)} className="mt-4 w-full rounded-2xl bg-sauge px-4 py-3 font-semibold text-white">
            {avis?.some((a) => a.mien) ? "Modifier mon avis" : "Laisser un avis"}
          </button>
        </Verrou>
      )}
      {lieu.source === "membre" && (
        <div className="mt-6 border-t border-sauge/20 pt-4 text-sm">
          {retrait === "confirmer" ? (
            <p>
              Retirer ce lieu de la carte ?{" "}
              <button
                type="button"
                onClick={() =>
                  supprimerLieu(lieu.cle).then((r) => {
                    setRetrait(r.message);
                    if (r.ok) {
                      apres();
                      setTimeout(fermer, 1200);
                    }
                  })
                }
                className="font-semibold text-terracotta underline"
              >
                Oui, le retirer
              </button>{" "}
              <button type="button" onClick={() => setRetrait("")} className="text-brun/60 underline">
                Annuler
              </button>
            </p>
          ) : retrait ? (
            <p className="text-brun/70">{retrait}</p>
          ) : (
            <button type="button" onClick={() => setRetrait("confirmer")} className="text-brun/60 underline">
              Tu as ajouté ce lieu par erreur ? Le retirer
            </button>
          )}
        </div>
      )}
    </section>
    </div>
  );
}

function FormAvis({ lieu, pseudo, fini, annuler }: { lieu: Lieu; pseudo: string; fini: () => void; annuler: () => void }) {
  const [note, setNote] = useState(0);
  const [res, action, enCours] = useActionState(envoyerAvis, null);
  useEffect(() => {
    if (res?.ok) fini();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [res]);

  return (
    <form action={action} className="mt-4 space-y-4 border-t border-sauge/20 pt-4">
      <input type="hidden" name="lieu" value={lieu.cle} />
      <input type="hidden" name="lieu_nom" value={lieu.nom} />
      <input type="hidden" name="note" value={note} />
      {!pseudo && (
        <label className="block">
          <span className="font-semibold">Ton pseudo</span>
          <span className="block text-sm text-brun/60">C&rsquo;est le nom que les autres membres verront.</span>
          <input name="pseudo" maxLength={30} required className="mt-1 w-full rounded-2xl border border-sauge/40 bg-white px-4 py-3" />
        </label>
      )}
      <div>
        <p className="font-semibold">Ta note</p>
        <div className="mt-1 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-label={`${n} étoile${n > 1 ? "s" : ""}`} onClick={() => setNote(n)} className={`text-3xl ${n <= note ? "text-terracotta" : "text-brun/20"}`}>
              ★
            </button>
          ))}
        </div>
      </div>
      <fieldset>
        <legend className="font-semibold">Tu y as mangé en</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {REGIMES_LIEUX.map((r) => (
            <label key={r.id} className="flex items-center gap-2 rounded-full border border-sauge/40 bg-white px-3 py-1.5 text-sm has-[:checked]:border-sauge has-[:checked]:bg-sauge has-[:checked]:text-white">
              <input type="checkbox" name="regimes" value={r.id} className="sr-only" />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="font-semibold">Côté régime, tout s&rsquo;est bien passé ?</legend>
        <label className="mt-2 flex items-center gap-2">
          <input type="radio" name="souci" value="non" defaultChecked className="h-5 w-5 accent-sauge" /> Oui, aucun souci
        </label>
        <label className="mt-1 flex items-center gap-2">
          <input type="radio" name="souci" value="oui" className="h-5 w-5 accent-sauge" /> Non, j&rsquo;ai eu un souci (contamination croisée, erreur…)
        </label>
      </fieldset>
      <label className="block">
        <span className="font-semibold">Ton expérience</span>
        <span className="block text-sm text-brun/60">Accueil, service, ambiance, ce que tu as mangé, ce qu&rsquo;il faut savoir avant d&rsquo;y aller.</span>
        <textarea name="texte" rows={5} maxLength={1000} required className="mt-1 w-full rounded-2xl border border-sauge/40 bg-white px-4 py-3" />
      </label>
      {res && !res.ok && <p className="text-sm text-terracotta">{res.message}</p>}
      <div className="flex gap-3">
        <button disabled={enCours} className="flex-1 rounded-2xl bg-sauge px-4 py-3 font-semibold text-white disabled:opacity-50">
          {enCours ? "Envoi…" : "Publier mon avis"}
        </button>
        <button type="button" onClick={annuler} className="rounded-2xl px-4 py-3 font-semibold text-brun/70">
          Annuler
        </button>
      </div>
    </form>
  );
}

type Position = { lat: number; lon: number };
type AutreAdresse = { adresse: string; position: Position | null; etat: string };

function FormLieu({
  modele,
  position,
  existants,
  centre,
  ouvrir,
  placer,
  annuler,
  fini,
}: {
  modele: Lieu | null;
  position: Position | null;
  existants: Lieu[];
  centre: () => Position | null;
  ouvrir: (l: Lieu, modifier?: boolean) => void;
  placer: (p: Position) => void;
  annuler: () => void;
  fini: () => void;
}) {
  // Un lieu du même nom déjà sur la carte, tout près : mieux vaut le compléter que le créer une seconde fois.
  const [nom, setNom] = useState(modele?.nom ?? "");
  const [adresse, setAdresse] = useState("");
  // Adresse remplie par une suggestion : on n'en propose pas d'autres tant qu'elle n'est pas modifiée.
  const [adresseAuto, setAdresseAuto] = useState("");
  const [type, setType] = useState(modele?.type ?? "");
  // Adresses supplémentaires du même établissement (chaîne, plusieurs boutiques…).
  const [autres, setAutres] = useState<AutreAdresse[]>([]);
  async function situerAutre(i: number) {
    const q = autres[i]?.adresse.trim() ?? "";
    if (q.length < 5) return;
    setAutres((a) => a.map((x, k) => (k === i ? { ...x, etat: "Je cherche…" } : x)));
    try {
      const r = await fetch(`/api/ville?q=${encodeURIComponent(q)}`).then((x) => x.json());
      setAutres((a) =>
        a.map((x, k) => (k === i ? (r.trouve ? { ...x, position: { lat: r.lat, lon: r.lon }, etat: "Adresse trouvée" } : { ...x, position: null, etat: "Adresse introuvable, vérifie-la." }) : x)),
      );
    } catch {
      setAutres((a) => a.map((x, k) => (k === i ? { ...x, etat: "La recherche n'a pas fonctionné." } : x)));
    }
  }
  const simple = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const memeNom = (a: string, b: string) => {
    const x = simple(a);
    const y = simple(b);
    if (!x || !y) return false;
    if (x.includes(y) || y.includes(x)) return true;
    const mots = new Set(x.split(" ").filter((m) => m.length >= 4));
    return y.split(" ").some((m) => m.length >= 4 && mots.has(m));
  };
  // Le lieu est peut-être déjà sur la carte, même s'il est masqué par les filtres : on regarde tous les lieux autour.
  const [autour, setAutour] = useState<Lieu[]>([]);
  useEffect(() => {
    if (!position || modele) return;
    const d = 0.004;
    const ctrl = new AbortController();
    fetch(`/api/lieux?bbox=${[position.lat - d, position.lon - d, position.lat + d, position.lon + d].map((x) => x.toFixed(5)).join(",")}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((j) => setAutour(j.lieux ?? []))
      .catch(() => {});
    return () => ctrl.abort();
  }, [position, modele]);
  const proche =
    position && nom.trim().length >= 3 && !modele
      ? [...autour, ...existants].find((l) => Math.abs(l.lat - position.lat) < 0.003 && Math.abs(l.lon - position.lon) < 0.004 && memeNom(l.nom, nom))
      : undefined;
  const [res, action, enCours] = useActionState(ajouterLieu, null);
  const [recherche, setRecherche] = useState("");
  const derniere = useRef("");

  // L'adresse tapée place le lieu tout seul sur la carte (on peut ensuite toucher la carte pour ajuster).
  async function situer(adresse: string) {
    const q = adresse.trim();
    if (q.length < 5 || q === derniere.current) return;
    derniere.current = q;
    setRecherche("Je cherche l'adresse…");
    try {
      const r = await fetch(`/api/ville?q=${encodeURIComponent(q)}`).then((x) => x.json());
      // Une suggestion a été choisie entre-temps : elle a priorité.
      if (derniere.current !== q) return;
      if (!r.trouve) return setRecherche("Je ne trouve pas cette adresse. Vérifie-la, ou touche la carte à l'endroit du lieu.");
      placer({ lat: r.lat, lon: r.lon });
      setRecherche("");
    } catch {
      setRecherche("La recherche n'a pas fonctionné. Touche la carte à l'endroit du lieu.");
    }
  }
  useEffect(() => {
    if (res?.ok) fini();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [res]);

  return (
    <form id="form-lieu" action={action} className="scroll-mt-4 space-y-4 rounded-2xl border border-sauge/30 bg-white px-5 py-5">
      <h2 className="font-titre text-xl font-semibold">{modele ? `Une autre adresse de ${modele.nom}` : "Ajouter un lieu"}</h2>
      <input type="hidden" name="autres" value={JSON.stringify(autres.filter((a) => a.position).map((a) => ({ adresse: a.adresse, ...a.position })))} />
      <p className={`text-sm ${position ? "text-sauge" : "text-terracotta"}`}>
        {position
          ? "Emplacement choisi. Si le repère n'est pas au bon endroit, touche la carte pour le déplacer."
          : "Écris l'adresse : le lieu se place tout seul sur la carte. Tu peux aussi toucher la carte à son emplacement."}
      </p>
      <input type="hidden" name="lat" value={position?.lat ?? ""} />
      <input type="hidden" name="lon" value={position?.lon ?? ""} />
      <label className="block">
        <span className="font-semibold">Nom du lieu</span>
        <input name="nom" maxLength={80} required autoComplete="off" value={nom} onChange={(e) => setNom(e.target.value)} className="mt-1 w-full rounded-2xl border border-sauge/40 bg-white px-4 py-3" />
      </label>
      {!modele && (
        <Suggestions
          texte={nom}
          mode="lieu"
          centre={centre}
          choisir={(x) => {
            setNom(x.nom);
            setAdresse(x.adresse);
            setAdresseAuto(x.adresse);
            if (x.type) setType(x.type);
            derniere.current = x.adresse;
            placer({ lat: x.lat, lon: x.lon });
            setRecherche("");
          }}
        />
      )}
      <label className="block">
        <span className="font-semibold">Type</span>
        <select name="type" required value={type} onChange={(e) => setType(e.target.value)} className="mt-1 w-full rounded-2xl border border-sauge/40 bg-white px-4 py-3">
          <option value="" disabled>Choisir…</option>
          {TYPES_LIEUX.map((t) => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="font-semibold">Cuisine</span>
        <select name="cuisine" defaultValue="" className="mt-1 w-full rounded-2xl border border-sauge/40 bg-white px-4 py-3">
          <option value="">Non précisée</option>
          {CUISINES_CHOIX.map((c) => (
            <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="font-semibold">Adresse</span>
        <div className="mt-1 flex gap-2">
          <input
            name="adresse"
            maxLength={140}
            autoComplete="off"
            value={adresse}
            onChange={(e) => setAdresse(e.target.value)}
            placeholder="Ex. : 6 rue du Cheval Vert, Montpellier"
            onBlur={(e) => situer(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                situer((e.target as HTMLInputElement).value);
              }
            }}
            className="min-w-0 flex-1 rounded-2xl border border-sauge/40 bg-white px-4 py-3"
          />
          <button
            type="button"
            onClick={(e) => situer(((e.currentTarget.previousElementSibling as HTMLInputElement) ?? { value: "" }).value)}
            className="rounded-2xl border border-sauge px-3 py-2 text-sm font-semibold text-sauge"
          >
            Situer
          </button>
        </div>
        {recherche && <span className="mt-1 block text-sm font-normal text-brun/70">{recherche}</span>}
      </label>
      <Suggestions
        texte={adresse === adresseAuto ? "" : adresse}
        mode="adresse"
        centre={centre}
        choisir={(x) => {
          setAdresse(x.adresse);
          setAdresseAuto(x.adresse);
          derniere.current = x.adresse;
          placer({ lat: x.lat, lon: x.lon });
          setRecherche("");
        }}
      />
      {autres.map((a, i) => (
        <div key={i}>
          <span className="font-semibold">Autre adresse {i + 1}</span>
          <div className="mt-1 flex gap-2">
            <input
              value={a.adresse}
              maxLength={140}
              placeholder="Ex. : 12 rue de la Loge, Montpellier"
              onChange={(e) => setAutres((x) => x.map((y, k) => (k === i ? { ...y, adresse: e.target.value, position: null, etat: "" } : y)))}
              onBlur={() => situerAutre(i)}
              className="min-w-0 flex-1 rounded-2xl border border-sauge/40 bg-white px-4 py-3"
            />
            <button type="button" onClick={() => situerAutre(i)} className="rounded-2xl border border-sauge px-3 py-2 text-sm font-semibold text-sauge">
              Situer
            </button>
          </div>
          <span className="mt-1 flex justify-between text-sm text-brun/70">
            <span className={a.position ? "text-sauge" : ""}>{a.etat}</span>
            <button type="button" onClick={() => setAutres((x) => x.filter((_, k) => k !== i))} className="underline">
              Retirer
            </button>
          </span>
        </div>
      ))}
      <button type="button" onClick={() => setAutres((x) => [...x, { adresse: "", position: null, etat: "" }])} className="text-sm font-semibold text-sauge underline">
        + Ajouter une autre adresse de cet établissement
      </button>
      <label className="block">
        <span className="font-semibold">Site internet</span>
        <input name="site" maxLength={200} inputMode="url" autoCapitalize="none" placeholder="www.monresto.fr" className="mt-1 w-full rounded-2xl border border-sauge/40 bg-white px-4 py-3" />
      </label>
      <label className="block">
        <span className="font-semibold">Téléphone</span>
        <input name="tel" maxLength={30} inputMode="tel" className="mt-1 w-full rounded-2xl border border-sauge/40 bg-white px-4 py-3" />
      </label>
      <label className="block">
        <span className="font-semibold">Instagram</span>
        <input name="instagram" maxLength={200} autoCapitalize="none" placeholder="@compte ou lien du profil" className="mt-1 w-full rounded-2xl border border-sauge/40 bg-white px-4 py-3" />
        {nom.trim().length >= 2 && (
          <a
            href={`https://duckduckgo.com/?q=${encodeURIComponent(`\\site:instagram.com ${nom} ${adresse.match(/\d{5}\s+([^,]+)$/)?.[1] ?? ""}`.trim())}`}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-block text-sm font-semibold text-sauge underline"
          >
            Chercher « {nom} » sur Instagram
          </a>
        )}
      </label>
      <fieldset>
        <legend className="font-semibold">Ce que le lieu propose</legend>
        <div className="mt-2 space-y-2">
          {REGIMES_LIEUX.map((r) => (
            <label key={r.id} className="flex items-center justify-between gap-3">
              <span>{r.label}</span>
              <select name={"r-" + r.id} defaultValue={modele?.regimes[r.id] ?? ""} className="rounded-xl border border-sauge/40 bg-white px-3 py-2 text-sm">
                <option value="">Non</option>
                <option value="option">Des options</option>
                <option value="100">100 % spécialisé</option>
              </select>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="font-semibold">Une précision ?</span>
        <input name="precision" maxLength={120} placeholder="Ex. : pain sans gluten le vendredi" className="mt-1 w-full rounded-2xl border border-sauge/40 bg-white px-4 py-3" />
      </label>
      {proche && (
        <div role="status" className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4">
          <p className="font-semibold">Cet établissement est déjà sur la Map</p>
          <div className="mt-3 rounded-xl bg-white px-4 py-3">
            <p className="text-sm text-brun/60">{nomType(proche.type)}</p>
            <p className="font-titre text-lg font-semibold">{proche.nom}</p>
            {proche.adresse && <p className="text-sm text-brun/80">{proche.adresse}</p>}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Object.entries(proche.regimes).length ? (
                Object.entries(proche.regimes).map(([r, n]) => (
                  <span key={r} className={`rounded-full px-3 py-1 text-xs font-semibold ${n === "100" ? "bg-brun text-white" : "bg-sauge/10 text-sauge"}`}>
                    {n === "100" ? nomRegime(r) : `Option ${nomRegime(r).toLowerCase()}`}
                  </span>
                ))
              ) : (
                <span className="text-sm text-brun/60">Aucun régime indiqué.</span>
              )}
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed">Un régime manque ou une info est fausse ? Modifie sa fiche : il s&rsquo;affichera sur ta Map selon tes régimes.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => ouvrir(proche, true)} className="rounded-2xl bg-sauge px-4 py-2 font-semibold text-white">
              Modifier cet établissement
            </button>
            <button type="button" onClick={() => ouvrir(proche)} className="rounded-2xl border border-sauge px-4 py-2 font-semibold text-sauge">
              Voir sa fiche
            </button>
          </div>
        </div>
      )}
      {res && !res.ok && <p className="text-sm text-terracotta">{res.message}</p>}
      <div className="flex gap-3">
        <button disabled={enCours || !position} className="flex-1 rounded-2xl bg-sauge px-4 py-3 font-semibold text-white disabled:opacity-50">
          {enCours ? "Ajout…" : "Ajouter à la carte"}
        </button>
        <button type="button" onClick={annuler} className="rounded-2xl px-4 py-3 font-semibold text-brun/70">
          Annuler
        </button>
      </div>
    </form>
  );
}

function FormRegime({ lieu, annuler, fini }: { lieu: Lieu; annuler: () => void; fini: (r: Lieu["regimes"], precision?: string) => void }) {
  const [res, action, enCours] = useActionState(signalerRegime, null);
  useEffect(() => {
    if (res?.ok && res.regimes) fini(res.regimes, res.precision);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [res]);
  return (
    <form action={action} className="mt-3 space-y-3 rounded-2xl border border-sauge/30 px-4 py-4">
      <input type="hidden" name="lieu" value={lieu.cle} />
      <p className="font-semibold">Qu&rsquo;est-ce que ce lieu propose ?</p>
      <div className="flex gap-2">
        <select name="regime" required defaultValue="" className="min-w-0 flex-1 rounded-xl border border-sauge/40 bg-white px-3 py-2">
          <option value="" disabled>Régime…</option>
          {REGIMES_LIEUX.map((r) => (
            <option key={r.id} value={r.id}>{r.label}</option>
          ))}
        </select>
        <select name="niveau" defaultValue="option" className="rounded-xl border border-sauge/40 bg-white px-3 py-2">
          <option value="option">Des options</option>
          <option value="100">100 %</option>
        </select>
      </div>
      <label className="block text-sm">
        Une précision ? (facultatif)
        <input name="precision" maxLength={120} placeholder="Ex. : pain sans gluten le vendredi" className="mt-1 w-full rounded-xl border border-sauge/40 bg-white px-3 py-2 text-base" />
      </label>
      {res && !res.ok && <p className="text-sm text-terracotta">{res.message}</p>}
      <div className="flex gap-3">
        <button disabled={enCours} className="flex-1 rounded-2xl bg-sauge px-4 py-2 font-semibold text-white disabled:opacity-50">
          Ajouter
        </button>
        <button type="button" onClick={annuler} className="rounded-2xl px-4 py-2 font-semibold text-brun/70">
          Annuler
        </button>
      </div>
    </form>
  );
}
