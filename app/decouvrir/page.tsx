"use client";
// Présentation d'Alliée, gardée de côté (non reliée pour l'instant) en attendant de décider de sa place.
import Presentation from "../commencer/Presentation";

export default function Decouvrir() {
  return <Presentation onCommencer={() => window.location.assign("/inscription")} />;
}
