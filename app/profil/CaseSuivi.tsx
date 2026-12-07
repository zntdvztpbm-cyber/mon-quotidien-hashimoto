"use client";
// Case « Suivre ma position » : en la cochant, Safari demande l'autorisation de localisation, et la ville trouvée s'affiche.
import { useState } from "react";

export default function CaseSuivi({ actif }: { actif: boolean }) {
  const [coche, setCoche] = useState(actif);
  const [pos, setPos] = useState<{ lat: number; lon: number } | null>(null);
  const [message, setMessage] = useState("");

  function basculer(v: boolean) {
    setCoche(v);
    setMessage("");
    if (!v) return;
    if (!("geolocation" in navigator)) return setMessage("Ton téléphone ne donne pas sa position : ta ville tapée ci-dessous sera utilisée.");
    setMessage("Je cherche ta position…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPos({ lat: p.coords.latitude, lon: p.coords.longitude });
        setMessage("Position trouvée : ta ville sera mise à jour en enregistrant.");
      },
      () => setMessage("La localisation n’est pas autorisée. Autorise-la pour Safari dans Réglages, ou garde ta ville tapée ci-dessous."),
      { enableHighAccuracy: false, maximumAge: 30 * 60 * 1000, timeout: 15000 },
    );
  }

  return (
    <div>
      <label className="flex items-start gap-3 rounded-2xl border border-sauge/30 bg-white px-5 py-4 text-lg has-[:checked]:border-sauge has-[:checked]:bg-sauge/10">
        <input type="checkbox" name="suivre" value="oui" checked={coche} onChange={(e) => basculer(e.target.checked)} className="mt-1.5 h-5 w-5 accent-[#4f6b57]" />
        <span>
          <span className="font-semibold">Suivre ma position</span>
          <span className="block text-base text-brun/70">
            Ta ville change toute seule quand tu voyages, à chaque ouverture de l’appli. Seule la ville est gardée, jamais ta position exacte.
          </span>
        </span>
      </label>
      {pos && (
        <>
          <input type="hidden" name="lat" value={pos.lat} />
          <input type="hidden" name="lon" value={pos.lon} />
        </>
      )}
      {message && <p className="mt-2 text-sm leading-relaxed text-brun/70">{message}</p>}
    </div>
  );
}
