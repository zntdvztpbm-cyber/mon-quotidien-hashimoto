"use client";

import { useMemo, useState } from "react";
import { aliments, normaliser, situations, type SituationId, type Verdict } from "./avis";
import { trouver } from "./approx";
import Scanner from "./Scanner";
import { NOMS_COURTS, pire } from "./croiser";
import { avisRegimes, REGIMES_AVIS } from "./regimes";
const style: Record<Verdict, { titre: string; icone: string; carte: string; pastille: string }> = {
  v: {
    titre: "Compatible",
    icone: "✓",
    carte: "border-green-700/40 bg-green-50",
    pastille: "bg-green-200 text-green-950",
  },
  o: {
    titre: "À vérifier ou en petite quantité",
    icone: "!",
    carte: "border-amber-600/50 bg-amber-50",
    pastille: "bg-amber-200 text-amber-950",
  },
  r: {
    titre: "À éviter",
    icone: "✕",
    carte: "border-red-700/40 bg-red-50",
    pastille: "bg-red-200 text-red-950",
  },
};

export default function Verificateur({ disponibles, regimes = [] }: { disponibles: SituationId[]; regimes?: string[] }) {
  const [recherche, setRecherche] = useState("");

  const info = situations.find((s) => s.id === disponibles[0])!;
  // Régimes du profil qui changent l'avis (anti-inflammatoire n'exclut aucun aliment).
  const sesRegimes = REGIMES_AVIS.filter((r) => regimes.includes(r.id));
  const plusieurs = disponibles.length > 1 || sesRegimes.length > 0;

  const { resultats, approx } = useMemo(() => {
    const q = normaliser(recherche);
    if (!q) return { resultats: [], approx: false };
    const base = aliments;
    const exact = base
      .filter((a) => !q || normaliser(a.nom).includes(q) || (a.mots ?? []).some((m) => normaliser(m).includes(q)))
      .sort((x, y) => x.nom.localeCompare(y.nom, "fr"));
    if (exact.length > 0) return { resultats: exact, approx: false };
    return { resultats: trouver(base, recherche).slice(0, 5), approx: true };
  }, [recherche, disponibles]);

  return (
    <div className="mt-6">
      <p className="text-sm font-semibold text-sauge">
        {plusieurs ? `Avis croisé pour : ${[...disponibles.map((d) => NOMS_COURTS[d] ?? d), ...sesRegimes.map((r) => r.label.toLowerCase())].join(" + ")}` : info.label}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-brun/80">
        {plusieurs
          ? "Je retiens l’avis le plus prudent entre ta maladie et tes régimes. Vert : compatible avec tout. Orange : à vérifier ou en petite quantité. Rouge : à éviter pour au moins l’un d’eux."
          : info.aide}
      </p>
      {disponibles.some((d) => d === "hashimoto" || d === "basedow") && !disponibles.includes("coeliaque") && (
        <p className="mt-3 rounded-2xl bg-sauge/10 px-4 py-3 text-sm leading-relaxed">
          <strong>Bon à savoir :</strong> avec {disponibles.includes("hashimoto") ? "Hashimoto" : "Basedow"}, la maladie cœliaque est un peu
          plus fréquente (environ 1 personne sur 60). Demande à ton médecin si un dépistage par prise de sang est utile pour
          toi, idéalement avant d&rsquo;arrêter le gluten : le régime sans gluten peut fausser le test.
        </p>
      )}
      <label htmlFor="recherche" className="mt-5 block font-semibold">
        Quel aliment veux-tu vérifier ?
      </label>
      <input
        id="recherche"
        type="search"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        placeholder="Ex. : pain, oignon, yaourt…"
        className="mt-2 w-full rounded-2xl border border-sauge/40 bg-white px-4 py-3 text-lg"
      />

      {recherche.trim() !== "" && (
        <p role="status" className="mt-4 text-sm text-brun/70">
          {resultats.length} aliment{resultats.length > 1 ? "s" : ""}
        </p>
      )}

      {approx && resultats.length > 0 && (
        <p className="mt-2 rounded-2xl bg-white px-4 py-3 font-semibold text-sauge">
          Je n&rsquo;ai pas trouvé « {recherche} ». Tu cherchais peut-être :
        </p>
      )}

      <ul className="mt-2 space-y-3">
        {resultats.map((a) => {
          const avis = [
            ...disponibles.map((d) => ({ d: NOMS_COURTS[d] ?? d, v: a[d][0], note: a[d][1] })),
            ...avisRegimes(a, regimes).map((r) => ({ d: r.label, v: r.v, note: r.note })),
          ];
          const v = pire(avis.map((x) => x.v));
          const st = style[v];
          // Plusieurs maladies : on montre d'abord ce qui pose question, puis le reste.
          const notes = plusieurs
            ? [...avis].sort((x, y) => "rov".indexOf(x.v) - "rov".indexOf(y.v)).map((x) => ({ v: x.v, texte: `${x.d} : ${x.note}` }))
            : [{ v, texte: avis[0].note }];
          return (
            <li key={a.nom} className={`rounded-2xl border px-5 py-4 ${st.carte}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold leading-snug">{a.nom}</p>
                  <p className="text-sm text-brun/70">{a.categorie}</p>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${st.pastille}`}>
                  <span aria-hidden="true">{st.icone} </span>
                  {st.titre}
                </span>
              </div>
              {notes.map((n) => (
                <p key={n.texte} className="mt-2 leading-relaxed">
                  {plusieurs && <span aria-hidden="true" className={`mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle ${n.v === "r" ? "bg-red-600" : n.v === "o" ? "bg-amber-500" : "bg-green-600"}`} />}
                  {n.texte}
                </p>
              ))}
            </li>
          );
        })}
        {recherche.trim() !== "" && resultats.length === 0 && (
          <li className="rounded-2xl border border-brun/20 bg-white px-5 py-4 leading-relaxed">
            Je ne connais pas encore cet aliment. Vérifie son étiquette et demande conseil à ton médecin ou à ton
            diététicien.
          </li>
        )}
      </ul>

      <Scanner situations={disponibles} regimes={regimes} />
    </div>
  );
}
