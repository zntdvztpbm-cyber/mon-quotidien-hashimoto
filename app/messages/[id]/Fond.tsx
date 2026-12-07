"use client";
// Fond de la discussion choisi dans Mon compte, Mes messages (gardé sur l'appareil).
import { useEffect, useState } from "react";
import { CLE_FOND, FONDS } from "@/lib/reglages-messages";

export default function Fond() {
  const [id, setId] = useState("creme");
  useEffect(() => {
    try {
      setId(localStorage.getItem(CLE_FOND) ?? "creme");
    } catch {}
  }, []);
  const f = FONDS.find((x) => x.id === id) ?? FONDS[0];
  return <div aria-hidden="true" className="fixed inset-0 -z-10" style={f.style} />;
}
