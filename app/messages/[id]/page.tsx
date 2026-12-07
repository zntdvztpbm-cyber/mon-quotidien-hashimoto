import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { membreConnecte } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import { CHAMPS_FICHE, bloques, fiche, idValide, moiAbonne } from "@/lib/membres";
import Avatar from "../../Avatar";
import Rafraichir from "../Rafraichir";
import Ecrire from "./Ecrire";
import MarquerLu from "./MarquerLu";
import Fond from "./Fond";
import { bloquer, signaler } from "../actions";

export const metadata = { title: "Conversation – Alliée" };

export default async function Conversation({ params }: { params: Promise<{ id: string }> }) {
  const { email } = await membreConnecte();
  const moi = await moiAbonne(email);
  if (!moi) redirect("/plan");
  const { id } = await params;
  if (!idValide(id) || id === moi.id) notFound();
  if ((await bloques(moi.id)).has(id)) redirect("/messages");

  const admin = clientAdmin();
  const { data: autre } = await admin.from("abonnes").select(`${CHAMPS_FICHE}, statut`).eq("membre_id", id).maybeSingle();
  if (!autre || autre.statut !== "actif") notFound();
  const f = fiche(autre as never);

  const { data } = await admin
    .from("messages")
    .select("id, de, texte, cree_le")
    .or(`and(de.eq.${moi.id},a.eq.${id}),and(de.eq.${id},a.eq.${moi.id})`)
    .order("cree_le", { ascending: false })
    .limit(300);
  const fil = (data ?? []).reverse();

  return (
    <main className="relative isolate mx-auto flex max-w-xl flex-col px-6 pb-40 pt-10">
      <Rafraichir secondes={6} />
      {/* En-tête de la discussion, toujours visible : la flèche ramène à toutes les conversations. */}
      <div className="sticky top-0 z-20 -mx-6 -mt-10 flex items-center gap-3 border-b border-sauge/20 bg-creme/95 px-3 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur">
        <Link prefetch={true} href="/messages" aria-label="Toutes mes conversations" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sauge active:bg-sauge/10">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </Link>
        <Avatar photo={f.photo} pseudo={f.pseudo} taille="h-11 w-11 text-lg" />
        <div className="min-w-0">
          <h1 className="truncate font-titre text-xl font-bold leading-tight">{f.pseudo}</h1>
          {f.ville && <p className="text-sm text-brun/70">{f.ville}</p>}
        </div>
      </div>
      {(f.maladies.length > 0 || f.regimes.length > 0) && (
        <p className="mt-3 flex flex-wrap gap-1.5">
          {[...f.maladies, ...f.regimes].map((x) => (
            <span key={x} className="rounded-full bg-sauge/10 px-3 py-1 text-sm text-sauge">
              {x}
            </span>
          ))}
        </p>
      )}

      <div className="mt-6 space-y-2">
        {fil.length === 0 && <p className="text-brun/70">Écris le premier message : présente-toi en quelques mots.</p>}
        {fil.map((m) => {
          const deMoi = m.de === moi.id;
          return (
            <div key={m.id as string} className={`flex ${deMoi ? "justify-end" : "justify-start"}`}>
              <p
                className={`max-w-[85%] whitespace-pre-wrap break-words rounded-3xl px-4 py-2.5 leading-relaxed ${deMoi ? "rounded-br-md bg-sauge text-white" : "rounded-bl-md border border-sauge/30 bg-white"}`}
              >
                {m.texte as string}
                <span className={`mt-0.5 block text-right text-xs ${deMoi ? "text-white/70" : "text-brun/50"}`}>
                  {new Date(m.cree_le as string).toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </span>
              </p>
            </div>
          );
        })}
      </div>

      <details className="mt-8 text-sm">
        <summary className="cursor-pointer font-semibold text-brun/70">Bloquer ou signaler</summary>
        <div className="mt-3 space-y-4 rounded-2xl border border-sauge/30 bg-white px-4 py-4">
          <form action={bloquer}>
            <input type="hidden" name="a" value={id} />
            <p className="leading-relaxed">Bloquer : vous ne vous verrez plus sur la Map et ne pourrez plus vous écrire.</p>
            <button className="mt-2 rounded-full border border-terracotta px-5 py-2 font-semibold text-terracotta">Bloquer {f.pseudo}</button>
          </form>
          <form action={signaler}>
            <input type="hidden" name="a" value={id} />
            <p className="leading-relaxed">Signaler un message déplacé, insultant ou une arnaque (le membre est aussi bloqué).</p>
            <textarea name="raison" rows={2} maxLength={500} placeholder="Ce qui s’est passé (facultatif)" className="mt-2 w-full rounded-2xl border border-sauge/40 px-4 py-2 text-base" />
            <button className="mt-2 rounded-full bg-terracotta px-5 py-2 font-semibold text-white">Signaler</button>
          </form>
        </div>
      </details>

      <Ecrire a={id} />
      <MarquerLu de={id} />
      <Fond />
    </main>
  );
}
