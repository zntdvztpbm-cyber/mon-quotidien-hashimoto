import { lecteur } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import { Bandeau } from "../Verrou";
import Carte from "./Carte";
import Link from "next/link";
import { nonLus } from "@/lib/membres";

export const metadata = { title: "Map – Alliée" };

export default async function PageCarte() {
  const { email, abonne } = await lecteur();
  let regimes: string[] = [];
  let pseudo = "";
  if (email) {
    const { data } = await clientAdmin().from("abonnes").select("regimes, pseudo").eq("email", email).maybeSingle();
    regimes = (data?.regimes as string[] | null) ?? [];
    pseudo = (data?.pseudo as string | null) ?? "";
  }
  const messagesNonLus = abonne ? await nonLus(email) : 0;
  return (
    <main className="mx-auto max-w-xl px-6 pb-28 pt-10">
      {!abonne && <Bandeau />}
      <div className="flex items-center gap-3">
        <h1 className="font-titre text-3xl font-bold leading-tight">Map</h1>
        {abonne && (
          <Link prefetch={true} href="/messages" aria-label={messagesNonLus ? `Mes messages, ${messagesNonLus} non lu${messagesNonLus > 1 ? "s" : ""}` : "Mes messages"} className="relative ml-auto flex items-center gap-2 rounded-full border border-sauge/40 bg-white px-4 py-2 font-semibold text-sauge">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3.5 6.5 8.5 7 8.5-7" />
            </svg>
            Messages
            {messagesNonLus > 0 && (
              <span className="absolute -right-1.5 -top-1.5 min-w-5 rounded-full bg-terracotta px-1.5 text-center text-xs font-bold leading-5 text-white">
                {messagesNonLus > 9 ? "9+" : messagesNonLus}
              </span>
            )}
          </Link>
        )}
      </div>
      <p className="mt-2 leading-relaxed text-brun/80">
        Les restaurants, cafés, bars, boulangeries et pâtisseries qui proposent des plats adaptés à ton régime, et les avis
        des membres qui les ont testés.
      </p>
      <Carte abonne={abonne} regimesProfil={regimes} pseudo={pseudo} />
    </main>
  );
}
