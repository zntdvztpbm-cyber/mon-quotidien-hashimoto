import type { Metadata } from "next";
import { Playfair_Display, Open_Sans } from "next/font/google";
import "./globals.css";
import BarreMenu from "./BarreMenu";
import NouveauJour from "./NouveauJour";
import Genre from "./Genre";
import Chargement from "./Chargement";
import SuiviPosition from "./SuiviPosition";
import Sonnerie from "./Sonnerie";
import { Suspense } from "react";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", weight: ["600", "700"] });
const openSans = Open_Sans({ subsets: ["latin"], variable: "--font-opensans" });

export const metadata: Metadata = {
  title: "Alliée : ton quotidien avec une maladie chronique",
  description:
    "Un avis sur tes aliments, des recettes adaptées à ton régime, un journal de bord et des explications simples pour mieux vivre au quotidien avec ta maladie.",
  openGraph: {
    title: "Alliée : ton quotidien avec une maladie chronique",
    description: "Puis-je manger ça ? Recettes adaptées, journal de bord et explications simples.",
    locale: "fr_FR",
    type: "website",
  },
};

export const viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${playfair.variable} ${openSans.variable}`}>
      <body>
        {children}
        <BarreMenu />
        <NouveauJour />
        <Genre />
        <SuiviPosition />
        <Sonnerie />
        <Suspense fallback={null}>
          <Chargement />
        </Suspense>
      </body>
    </html>
  );
}
