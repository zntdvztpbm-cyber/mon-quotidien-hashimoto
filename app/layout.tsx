import type { Metadata } from "next";
import { Playfair_Display, Open_Sans } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", weight: ["600", "700"] });
const openSans = Open_Sans({ subsets: ["latin"], variable: "--font-opensans" });

export const metadata: Metadata = {
  title: "Alliée Santée – ton quotidien auto-immun en douceur",
  description:
    "Des recettes adaptées à ton régime, un journal de bord et des explications simples pour mieux vivre avec une maladie auto-immune, à commencer par Hashimoto.",
  openGraph: {
    title: "Alliée – ton quotidien auto-immun en douceur",
    description: "Recettes adaptées à ton régime, journal de bord et explications simples.",
    siteName: "Alliée",
    locale: "fr_FR",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${playfair.variable} ${openSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
