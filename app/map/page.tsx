import { lecteur } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import { Bandeau } from "../Verrou";
import Carte from "./Carte";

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
  return (
    <main className="mx-auto max-w-xl px-6 pb-28 pt-10">
      {!abonne && <Bandeau />}
      <h1 className="font-titre text-3xl font-bold leading-tight">Map</h1>
      <p className="mt-2 leading-relaxed text-brun/80">
        Les restaurants, cafés, bars, boulangeries et pâtisseries qui proposent des plats adaptés à ton régime, et les avis
        des membres qui les ont testés.
      </p>
      <Carte abonne={abonne} regimesProfil={regimes} pseudo={pseudo} />
    </main>
  );
}
