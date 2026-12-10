// @ts-nocheck
"use client";

import { useEffect, useRef, useState } from "react";
import { croiserProduit } from "./croiser";
import { enregistrerProduit } from "./produit-actions";
import { cartes, icones, lancer, titres } from "./scanner-outils";

export default function Scanner({ situations, regimes = [] as string[] }: { situations: SituationId[]; regimes?: string[] }) {
  const [ouvert, setOuvert] = useState(false);
  const [produit, setProduit] = useState(null);
  const [erreur, setErreur] = useState("");
  const [attente, setAttente] = useState(false);
  const [code, setCode] = useState("");
  const [texte, setTexte] = useState("");
  const [introuvable, setIntrouvable] = useState("");
  const [nomSaisi, setNomSaisi] = useState("");
  const [merci, setMerci] = useState("");
  const video = useRef(null);

  async function chercher(c) {
    const propre = String(c).replace(/\D/g, "");
    if (propre.length < 8) {
      setErreur("Le code-barres doit contenir 8 à 14 chiffres.");
      return;
    }
    setErreur("");
    setProduit(null);
    setIntrouvable("");
    setMerci("");
    setAttente(true);
    try {
      const r = await fetch("/api/produit?code=" + propre);
      const j = await r.json();
      if (!j.trouve) {
        setIntrouvable(propre);
        setErreur(
          "Ce produit n'est pas encore dans la base. Vérifie d'abord que le numéro ci-dessus est bien celui imprimé sous le code-barres. Si oui, tape sa liste d'ingrédients ci-dessous : je l'analyse et je l'ajoute à la base pour les prochaines fois.",
        );
      } else {
        const p = j.produit;
        setProduit({
          nom: p.product_name_fr || p.product_name || "Produit sans nom",
          typeNom: [p.product_name_fr, p.product_name, p.generic_name_fr].filter(Boolean).join(" "),
          marque: p.brands || "",
          image: p.image_front_small_url || "",
          ingredients: p.ingredients_text_fr || p.ingredients_text || "",
          allergenes: p.allergens_tags || [],
          traces: p.traces_tags || [],
          additifs: p.additives_tags || [],
          labels: p.labels_tags || [],
          nova: typeof p.nova_group === "number" ? p.nova_group : null,
          sucres: p.nutriments && typeof p.nutriments.sugars_100g === "number" ? p.nutriments.sugars_100g : null,
          glucides: p.nutriments && typeof p.nutriments.carbohydrates_100g === "number" ? p.nutriments.carbohydrates_100g : null,
          sel: p.nutriments && typeof p.nutriments.salt_100g === "number" ? p.nutriments.salt_100g : null,
          base: !j.alliee,
        });
      }
    } catch (e) {
      setErreur("Je n'arrive pas à joindre la base de produits. Vérifie ta connexion ou tape la liste des ingrédients.");
    }
    setAttente(false);
  }

  async function analyserTexte() {
    if (texte.trim().length < 3) return;
    setErreur("");
    if (introuvable) {
      const ok = await enregistrerProduit(introuvable, nomSaisi, texte);
      setMerci(ok ? "Merci, ce produit est ajouté à la base : il sera reconnu au prochain scan." : "");
      if (ok) setIntrouvable("");
    }
    setProduit({ nom: nomSaisi.trim() || "Liste saisie", marque: "", image: "", ingredients: texte, allergenes: [], traces: [], additifs: [], labels: [], nova: null, sucres: null, base: false });
  }

  useEffect(() => {
    if (!ouvert) return;
    let vivant = true;
    let stop = null;
    lancer(video.current, (texte) => {
      setOuvert(false);
      setCode(texte);
      chercher(texte);
    })
      .then((s) => (vivant ? (stop = s) : s()))
      .catch(() => {
        if (!vivant) return;
        setOuvert(false);
        setErreur("Je n'arrive pas à ouvrir la caméra. Autorise-la dans Safari, ou tape le numéro du code-barres ci-dessous.");
      });
    return () => {
      vivant = false;
      if (stop) stop();
    };
  }, [ouvert]);

  const res = produit ? croiserProduit(produit, situations, regimes) : null;

  return (
    <section className="mt-6 rounded-2xl border border-sauge/30 bg-white px-5 py-5">
      <h2 className="font-titre text-xl font-semibold text-sauge">Scanner un produit</h2>
      <p className="mt-1 leading-relaxed">Scanne le code-barres : je regarde les ingrédients pour tes maladies et tes régimes à la fois.</p>
      <button
        onClick={() => setOuvert(true)}
        className="mt-3 block w-full rounded-full bg-terracotta px-6 py-4 text-center text-lg font-semibold text-white"
      >
        Scanner un code-barres
      </button>

      <div className="mt-4 flex gap-2">
        <input
          inputMode="numeric"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Ou tape le numéro du code-barres"
          className="min-w-0 flex-1 rounded-2xl border border-sauge/40 px-4 py-3 text-base"
        />
        <button onClick={() => chercher(code)} className="rounded-2xl border border-sauge px-4 py-3 font-semibold text-sauge">
          Chercher
        </button>
      </div>

      {attente && <p className="mt-3 text-sm text-brun/70">Je cherche le produit…</p>}
      {erreur && <p className="mt-3 rounded-2xl bg-amber-50 px-4 py-3 leading-relaxed">{erreur}</p>}

      {res && (
        <div className={`mt-4 rounded-2xl border px-5 py-4 ${cartes[res.verdict]}`}>
          <div className="flex items-start gap-3">
            {produit.image && <img src={produit.image} alt="" className="h-16 w-16 rounded-xl object-contain" />}
            <div>
              <p className="text-lg font-semibold leading-snug">{produit.nom}</p>
              {produit.marque && <p className="text-sm text-brun/70">{produit.marque}</p>}
            </div>
          </div>
          <p className="mt-3 text-lg font-bold">
            <span aria-hidden="true">{icones[res.verdict]} </span>
            {titres[res.verdict]}
          </p>
          <ul className="mt-2 space-y-2 leading-relaxed">
            {res.lignes.map((l, i) => (
              <li key={i}>
                <span aria-hidden="true">{icones[l.v]} </span>
                {l.texte}
              </li>
            ))}
          </ul>
          {produit.ingredients && (
            <details className="mt-3">
              <summary className="cursor-pointer font-semibold">Ingrédients lus</summary>
              <p className="mt-2 text-sm leading-relaxed">{produit.ingredients}</p>
            </details>
          )}
          <p className="mt-3 text-sm leading-relaxed text-brun/70">
            Repère indicatif, pas un avis médical. Les recettes changent et la base peut être incomplète : lis toujours
            l&rsquo;étiquette du produit.
            {produit.base && " Données : Open Food Facts (licence ODbL)."}
          </p>
        </div>
      )}

      {merci && <p className="mt-3 rounded-2xl bg-sauge/10 px-4 py-3 leading-relaxed">{merci}</p>}

      <details className="mt-4" open={!!introuvable || undefined}>
        <summary className="cursor-pointer font-semibold text-sauge">Coller la liste des ingrédients</summary>
        {introuvable && (
          <input
            value={nomSaisi}
            onChange={(e) => setNomSaisi(e.target.value)}
            placeholder="Nom du produit et marque (facultatif)"
            className="mt-2 w-full rounded-2xl border border-sauge/40 px-4 py-3 text-base"
          />
        )}
        <textarea
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          rows={4}
          placeholder="Ex. : farine de blé, sucre, beurre, sel…"
          className="mt-2 w-full rounded-2xl border border-sauge/40 px-4 py-3 text-base"
        />
        <button onClick={analyserTexte} className="mt-2 rounded-2xl border border-sauge px-4 py-3 font-semibold text-sauge">
          Analyser
        </button>
      </details>

      {ouvert && (
        <div className="fixed inset-0 z-50 bg-black">
          <video ref={video} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" />
          <button
            onClick={() => setOuvert(false)}
            className="absolute left-4 top-4 rounded-full bg-white/90 px-5 py-3 font-bold text-brun"
          >
            ✕ Fermer
          </button>
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-[85%] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-3xl border-4 border-dashed border-white" />
          <p className="pointer-events-none absolute inset-x-0 top-[calc(50%+9rem)] text-center text-lg font-semibold text-white">
            Scannez le code-barres du produit
          </p>
        </div>
      )}
    </section>
  );
}
