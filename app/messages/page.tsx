import Link from "next/link";
import { redirect } from "next/navigation";
import { membreConnecte } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import { CHAMPS_FICHE, bloques, fiche, moiAbonne } from "@/lib/membres";
import Avatar from "../Avatar";
import Rafraichir from "./Rafraichir";

export const metadata = { title: "Messages – Alliée" };

const heure = (d: string) => {
  const date = new Date(d);
  const jour = date.toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" });
  const aujourdhui = new Date().toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" });
  return jour === aujourdhui
    ? date.toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "short" });
};

export default async function Messages({ searchParams }: { searchParams: Promise<{ bloque?: string; signale?: string }> }) {
  const { email } = await membreConnecte();
  const moi = await moiAbonne(email);
  if (!moi) redirect("/plan");
  const { bloque, signale } = await searchParams;
  const admin = clientAdmin();
  const exclus = await bloques(moi.id);
  const { data } = await admin
    .from("messages")
    .select("de, a, texte, lu, cree_le")
    .or(`de.eq.${moi.id},a.eq.${moi.id}`)
    .order("cree_le", { ascending: false })
    .limit(1000);
  const convs = new Map<string, { dernier: string; quand: string; deMoi: boolean; nonLus: number }>();
  for (const m of data ?? []) {
    const autre = (m.de === moi.id ? m.a : m.de) as string;
    if (exclus.has(autre)) continue;
    const c = convs.get(autre) ?? { dernier: m.texte as string, quand: m.cree_le as string, deMoi: m.de === moi.id, nonLus: 0 };
    if (m.a === moi.id && !m.lu) c.nonLus++;
    convs.set(autre, c);
  }
  const ids = [...convs.keys()];
  const { data: gens } = ids.length ? await admin.from("abonnes").select(CHAMPS_FICHE).in("membre_id", ids) : { data: [] };
  const fiches = new Map((gens ?? []).map((g) => [g.membre_id as string, fiche(g as never)]));

  return (
    <main className="mx-auto max-w-xl px-6 pb-28 pt-10">
      <Rafraichir secondes={15} />
      <Link prefetch={true} href="/espace" className="text-sm font-semibold text-sauge underline">
        ← Retour à l’accueil
      </Link>
      <h1 className="mt-4 font-titre text-3xl font-bold leading-tight">Messages</h1>

      {(bloque || signale) && (
        <p role="status" className="mt-4 rounded-2xl bg-sauge/15 px-5 py-4 leading-relaxed">
          {signale ? "Merci, c’est signalé. Ce membre est aussi bloqué : vous ne vous verrez plus." : "Ce membre est bloqué : vous ne vous verrez plus et ne pourrez plus vous écrire."}
        </p>
      )}

      {ids.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-sauge/30 bg-white px-5 py-5 leading-relaxed">
          <p>Pas encore de conversation.</p>
          <p className="mt-2 text-brun/80">
            Sur la Map, touche « Voir les membres » : tu trouveras les membres de chaque ville qui ont choisi d’être visibles, et tu pourras leur écrire.
          </p>
          <Link prefetch={true} href="/map" className="mt-4 inline-block rounded-full bg-sauge px-6 py-3 font-semibold text-white">
            Aller sur la Map
          </Link>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-sauge/20 overflow-hidden rounded-2xl border border-sauge/30 bg-white">
          {ids.map((id) => {
            const c = convs.get(id)!;
            const f = fiches.get(id);
            return (
              <li key={id}>
                <Link prefetch={true} href={`/messages/${id}`} className="flex items-center gap-3 px-4 py-4">
                  <Avatar photo={f?.photo ?? null} pseudo={f?.pseudo ?? ""} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={`truncate text-lg ${c.nonLus ? "font-bold" : "font-semibold"}`}>{f?.pseudo ?? "Membre"}</span>
                      <span className="shrink-0 text-sm text-brun/60">{heure(c.quand)}</span>
                    </span>
                    <span className={`block truncate ${c.nonLus ? "font-semibold text-brun" : "text-brun/70"}`}>
                      {c.deMoi ? "Toi : " : ""}
                      {c.dernier}
                    </span>
                  </span>
                  {c.nonLus > 0 && (
                    <span className="shrink-0 rounded-full bg-terracotta px-2 py-0.5 text-sm font-bold text-white" aria-label={`${c.nonLus} non lus`}>
                      {c.nonLus}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-6 text-sm leading-relaxed text-brun/70">
        Sois bienveillante, ne partage pas ton adresse ni ton numéro trop vite, et ne suis pas un conseil médical reçu ici sans en parler à ton médecin. Un message
        te met mal à l’aise ? Ouvre la conversation et touche « Bloquer ou signaler ».
      </p>
    </main>
  );
}
