"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import maplibregl from "maplibre-gl";
import Avatar from "../Avatar";
import type { FicheMembre } from "@/lib/membres";

type Ville = { ville: string; lat: number; lon: number; n: number };

// Une bulle par ville avec le nombre de membres visibles. Toucher une bulle ouvre la liste de ses membres.
function bulleVille(v: Ville) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "membre";
  el.setAttribute("aria-label", `${v.n} membre${v.n > 1 ? "s" : ""} à ${v.ville}`);
  el.style.cssText = "padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))";
  const taille = v.n > 99 ? 54 : v.n > 9 ? 46 : 40;
  el.innerHTML = `<span style="display:flex;align-items:center;justify-content:center;gap:3px;width:${taille}px;height:${taille}px;border-radius:50%;background:#a85a38;border:3px solid #fff;color:#fff;font:700 14px system-ui"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>${v.n}</span>`;
  return el;
}

export default function CoucheMembres({ carte, actif, abonne, payer }: { carte: React.RefObject<maplibregl.Map | null>; actif: boolean; abonne: boolean; payer: () => void }) {
  const [villes, setVilles] = useState<Ville[] | null>(null);
  const [ouverte, setOuverte] = useState<string | null>(null);
  const [membres, setMembres] = useState<FicheMembre[] | null>(null);
  const marqueurs = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (!actif) return;
    let vivant = true;
    fetch("/api/membres", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => vivant && setVilles(j.villes ?? []))
      .catch(() => vivant && setVilles([]));
    return () => {
      vivant = false;
    };
  }, [actif]);

  useEffect(() => {
    const m = carte.current;
    marqueurs.current.forEach((x) => x.remove());
    marqueurs.current = [];
    if (!actif || !m || !villes) return;
    for (const v of villes) {
      const el = bulleVille(v);
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!abonne) return payer();
        setOuverte(v.ville);
      });
      marqueurs.current.push(new maplibregl.Marker({ element: el }).setLngLat([v.lon, v.lat]).addTo(m));
    }
    if (villes.length) {
      const b = new maplibregl.LngLatBounds();
      villes.forEach((v) => b.extend([v.lon, v.lat]));
      if (villes.length === 1) m.flyTo({ center: [villes[0].lon, villes[0].lat], zoom: 9 });
      else m.fitBounds(b, { padding: 60, maxZoom: 9 });
    }
    return () => {
      marqueurs.current.forEach((x) => x.remove());
      marqueurs.current = [];
    };
  }, [actif, villes, carte, abonne, payer]);

  useEffect(() => {
    if (!ouverte) return;
    setMembres(null);
    fetch("/api/membres?ville=" + encodeURIComponent(ouverte), { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setMembres(j.membres ?? []))
      .catch(() => setMembres([]));
  }, [ouverte]);

  if (!actif) return null;
  return (
    <>
      {villes && villes.length === 0 && (
        <p className="pointer-events-none absolute inset-x-3 bottom-3 rounded-xl bg-white/95 px-3 py-2 text-sm shadow">
          Personne n’est encore visible. Active ta visibilité dans Mon compte pour être la première de ta ville.
        </p>
      )}
      {ouverte && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-brun/40 sm:items-center" onClick={() => setOuverte(null)}>
          <div role="dialog" aria-label={`Membres à ${ouverte}`} className="max-h-[80vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-creme px-5 pb-8 pt-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-titre text-2xl font-bold">{ouverte}</h2>
              <button type="button" onClick={() => setOuverte(null)} className="rounded-full px-3 py-1 text-lg text-brun/60" aria-label="Fermer">
                ✕
              </button>
            </div>
            {!membres && <p className="mt-4 text-brun/70">Je cherche les membres…</p>}
            {membres && membres.length === 0 && <p className="mt-4 text-brun/70">Aucun membre visible ici pour le moment.</p>}
            <ul className="mt-4 space-y-3">
              {membres?.map((p) => (
                <li key={p.id} className="flex items-center gap-3 rounded-2xl border border-sauge/30 bg-white px-4 py-3">
                  <Avatar photo={p.photo} pseudo={p.pseudo} taille="h-12 w-12 text-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-semibold">{p.pseudo}</p>
                    {(p.maladies.length > 0 || p.regimes.length > 0) && (
                      <p className="mt-1 flex flex-wrap gap-1">
                        {[...p.maladies, ...p.regimes].map((x) => (
                          <span key={x} className="rounded-full bg-sauge/10 px-2 py-0.5 text-xs text-sauge">
                            {x}
                          </span>
                        ))}
                      </p>
                    )}
                  </div>
                  <Link href={`/messages/${p.id}`} className="shrink-0 rounded-full bg-sauge px-4 py-2 font-semibold text-white">
                    Écrire
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-brun/70">Pour apparaître ici, active « Me rendre visible » dans Mon compte, Ma visibilité sur la Map.</p>
          </div>
        </div>
      )}
    </>
  );
}
