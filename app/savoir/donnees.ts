export type Carte = {
  id: string;
  theme: string;
  titre: string;
  texte: string;
  essaye?: string;
  // Maladies concernées : ["*"] = visible pour toutes, sinon par ex. ["hashimoto"]
  maladies: string[];
};

export type Maladie = {
  id: string;
  label: string;
  disponible: boolean;
  // Si renseigné, la maladie est choisie sur une page dédiée (ex. diabète : type 1 ou 2)
  groupe?: string;
  court?: string;
};

export const maladies: Maladie[] = [
  { id: "hashimoto", label: "Hashimoto (hypothyroïdie)", disponible: true },
  { id: "basedow", label: "Basedow (hyperthyroïdie)", disponible: true },
  { id: "coeliaque", label: "Maladie cœliaque", disponible: true },
  { id: "sopk", label: "SOPK (syndrome des ovaires polykystiques)", disponible: true },
  { id: "polyarthrite", label: "Polyarthrite rhumatoïde", disponible: true },
  { id: "lupus", label: "Lupus (lupus érythémateux systémique)", disponible: true },
  { id: "psoriasis", label: "Psoriasis", disponible: true },
  { id: "rhumatisme-psoriasique", label: "Rhumatisme psoriasique", disponible: true },
  { id: "diabete1", label: "Diabète de type 1", court: "type 1", groupe: "diabete", disponible: true },
  { id: "diabete2", label: "Diabète de type 2", court: "type 2", groupe: "diabete", disponible: true },
  { id: "sii", label: "Intestin irritable et régime pauvre en FODMAP", disponible: true },
  { id: "crohn", label: "Maladie de Crohn (MICI)", disponible: true },
  { id: "rectocolite", label: "Rectocolite hémorragique (MICI)", disponible: true },
];

// Groupes : une seule ligne sur « Ma situation », qui ouvre une page pour choisir le détail
export const groupes = [
  { id: "diabete", label: "Diabète", intro: "Choisis ton type de diabète." },
];

export const themes = [
  { id: "comprendre", titre: "Comprendre ta maladie", intro: "Pour remplacer la confusion par de la connaissance." },
  { id: "assiette", titre: "Ton assiette", intro: "Des choix simples, sans privation, pour soutenir ton énergie." },
  { id: "nutriments", titre: "Les bonnes associations", intro: "Bien associer les aliments aide ton corps à mieux profiter de ce que tu manges." },
  { id: "fatigue", titre: "Fatigue, stress et mental", intro: "Prendre soin de ton énergie et de ton équilibre." },
  { id: "organisation", titre: "T'organiser sans t'épuiser", intro: "Des routines douces pour protéger ton énergie." },
  { id: "gluten-lait", titre: "Gluten et produits laitiers", intro: "Les comprendre pour tester ce qui te convient, sans te priver à l'aveugle." },
  { id: "intestin", titre: "Ton intestin", intro: "Une grande partie de ton immunité s'y joue : voyons comment en prendre soin." },
  { id: "micro", titre: "Vitamines et minéraux", intro: "Ceux qui comptent pour ta santé, et comment les trouver dans ton assiette." },
  { id: "analyses", titre: "Analyses et suivi médical", intro: "Pour mieux comprendre tes résultats et préparer tes rendez-vous." },
  { id: "pese", titre: "Ce qui peut peser", intro: "Des repères simples, sans diaboliser aucun aliment." },
] as const;

import { cartes1 } from "./cartes1";
import { cartes2 } from "./cartes2";
import { cartes3 } from "./cartes3";
import { cartes4 } from "./cartes4";
import { cartes5 } from "./cartes5";
import { cartes6 } from "./cartes6";
import { cartes7 } from "./cartes7";
import { cartes8 } from "./cartes8";
import { cartes9 } from "./cartes9";
import { cartes10 } from "./cartes10";

export const cartes: Carte[] = [...cartes1, ...cartes2, ...cartes3, ...cartes4, ...cartes5, ...cartes6, ...cartes7, ...cartes8, ...cartes9, ...cartes10];
