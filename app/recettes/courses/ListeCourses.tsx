"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CLE_COURSES, CLE_DEJA, ecrireListe, lireListe, quantiteLisible, regrouper } from "../courses-outils";

export default function ListeCourses({ recettes }: { recettes: { titre: string; ingredients: string[] }[] }) {
  const [choisies, setChoisies] = useState<string[] | null>(null);
  const [deja, setDeja] = useState<string[]>([]);
  const [copie, setCopie] = useState("");
  useEffect(() => {
    const maj = () => {
      setChoisies(lireListe(CLE_COURSES));
      setDeja(lireListe(CLE_DEJA));
    };
    maj();
    window.addEventListener("alliee:courses", maj);
    return () => window.removeEventListener("alliee:courses", maj);
  }, []);

  const selection = useMemo(() => recettes.filter((r) => choisies?.includes(r.titre)), [recettes, choisies]);
  const articles = useMemo(() => regrouper(selection), [selection]);
  const cleArticle = (a: { nom: string; unite: string }) => `${a.nom}|${a.unite}`;
  const aAcheter = articles.filter((a) => !deja.includes(cleArticle(a)));
  const chezMoi = articles.filter((a) => deja.includes(cleArticle(a)));

  if (choisies === null) return null;
  if (!selection.length)
    return (
      <div className="mt-6 leading-relaxed">
        <p>Ta liste est vide pour l&rsquo;instant.</p>
        <p className="mt-2 text-brun/70">Ouvre une recette et touche « Ajouter à ma liste de courses » : ses ingrédients s&rsquo;ajoutent ici, additionnés si plusieurs recettes utilisent le même.</p>
        <Link prefetch={true} href="/recettes" className="mt-5 inline-block rounded-full bg-sauge px-6 py-3 font-semibold text-white">
          Choisir des recettes
        </Link>
      </div>
    );

  const basculer = (k: string) => {
    const l = lireListe(CLE_DEJA);
    ecrireListe(CLE_DEJA, l.includes(k) ? l.filter((x) => x !== k) : [...l, k]);
  };
  const ligne = (a: (typeof articles)[number], coche: boolean) => (
    <li key={cleArticle(a)} className="border-b border-[#e3dccf]">
      <label className="flex cursor-pointer items-center gap-3 py-3">
        <input type="checkbox" checked={coche} onChange={() => basculer(cleArticle(a))} className="h-5 w-5 shrink-0 accent-[#4f6b57]" />
        <span className={`min-w-0 flex-1 ${coche ? "text-brun/50 line-through" : ""}`}>
          {a.nom}
          {a.recettes.length > 1 && <span className="block text-xs text-brun/50">pour {a.recettes.length} recettes</span>}
        </span>
        <span className={`shrink-0 text-sm ${coche ? "text-brun/40" : "font-semibold text-brun/80"}`}>{quantiteLisible(a)}</span>
      </label>
    </li>
  );

  return (
    <>
      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-brun/60">Mes recettes prévues</h2>
        <ul className="mt-2">
          {selection.map((r) => (
            <li key={r.titre} className="flex items-center justify-between gap-3 border-b border-[#e3dccf] py-3">
              <span className="font-titre text-lg">{r.titre}</span>
              <button
                type="button"
                onClick={() => ecrireListe(CLE_COURSES, lireListe(CLE_COURSES).filter((t) => t !== r.titre))}
                className="shrink-0 text-sm font-semibold text-brun/60 underline"
                aria-label={`Retirer ${r.titre} de la liste`}
              >
                Retirer
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-brun/60">À acheter · {aAcheter.length}</h2>
        <p className="mt-1 text-sm text-brun/60">Coche ce que tu as déjà chez toi : il passe en bas de la liste.</p>
        <ul className="mt-2 border-t border-[#e3dccf]">{aAcheter.map((a) => ligne(a, false))}</ul>
        {aAcheter.length === 0 && <p className="mt-3 text-sauge">Tu as déjà tout ce qu&rsquo;il faut.</p>}
      </section>

      {chezMoi.length > 0 && (
        <section className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-brun/60">Déjà chez moi · {chezMoi.length}</h2>
          <ul className="mt-2 border-t border-[#e3dccf]">{chezMoi.map((a) => ligne(a, true))}</ul>
        </section>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={async () => {
            const texte = "Liste de courses Alliée\n\n" + aAcheter.map((a) => `- ${a.nom}${quantiteLisible(a) ? " : " + quantiteLisible(a) : ""}`).join("\n");
            try {
              if (navigator.share) await navigator.share({ title: "Liste de courses", text: texte });
              else {
                await navigator.clipboard.writeText(texte);
                setCopie("Liste copiée : tu peux la coller dans Notes ou un message.");
              }
            } catch {}
          }}
          className="rounded-full bg-sauge px-5 py-3 font-semibold text-white"
        >
          Partager la liste
        </button>
        <button
          type="button"
          onClick={() => {
            ecrireListe(CLE_COURSES, []);
            ecrireListe(CLE_DEJA, []);
          }}
          className="rounded-full px-5 py-3 font-semibold text-brun/60"
        >
          Tout effacer
        </button>
      </div>
      {copie && <p className="mt-2 text-sm text-sauge">{copie}</p>}
    </>
  );
}
