"use client";
// Accord au masculin : quand la personne a indiqué être un homme, les textes adressés à « tu » passent au masculin
// (fatiguée → fatigué, abonnée → abonné…), sur toutes les pages, y compris celles qui changent après coup.
import { useEffect } from "react";

// Mots qui, dans l'appli, désignent toujours la personne : remplacés partout.
const MOTS: [string, string][] = [
  ["fatiguée", "fatigué"], ["épuisée", "épuisé"], ["reposée", "reposé"], ["rassasiée", "rassasié"], ["abonnée", "abonné"],
  ["abonnées", "abonnés"], ["inscrite", "inscrit"], ["inscrites", "inscrits"], ["paresseuse", "paresseux"], ["nerveuse", "nerveux"],
  ["vigilante", "vigilant"], ["essoufflée", "essoufflé"], ["ballonnée", "ballonné"], ["étourdie", "étourdi"],
  ["diagnostiquée", "diagnostiqué"], ["réveillée", "réveillé"], ["Satisfaite ou remboursée", "Satisfait ou remboursé"],
  ["Prête", "Prêt"], ["prête à", "prêt à"], ["Testeuse", "Testeur"],
];
// Mots ambigus (« une seule fois ») : remplacés seulement après « tu es », « te sens »…
const APRES_TU: [string, string][] = [
  ["seule", "seul"], ["prête", "prêt"], ["connectée", "connecté"], ["touchée", "touché"], ["tentée", "tenté"], ["suivie", "suivi"],
  ["âgée", "âgé"], ["concernée", "concerné"], ["sûre", "sûr"], ["contente", "content"], ["stressée", "stressé"],
  ["motivée", "motivé"], ["perdue", "perdu"], ["sentie", "senti"], ["anxieuse", "anxieux"], ["heureuse", "heureux"],
];
const debut = "(?:tu es|tu te sens|te sens|tu t'es|tu t’es|t'es|t’es|tu étais|tu seras|te sentir|tu restes|es-tu|Es-tu|tu n'es pas|tu n’es pas|être)";
const regles: [RegExp, string][] = [
  // (pas de « lookbehind », que les anciens iPhone ne comprennent pas : le caractère d'avant est capturé puis remis)
  ...MOTS.map(([f, m]) => [new RegExp(`(^|[^\\p{L}])${f}(?![\\p{L}])`, "gu"), `$1${m}`] as [RegExp, string]),
  ...MOTS.filter(([f]) => /^\p{Ll}/u.test(f)).map(([f, m]) => [new RegExp(`(^|[^\\p{L}])${f[0].toUpperCase()}${f.slice(1)}(?![\\p{L}])`, "gu"), `$1${m[0].toUpperCase()}${m.slice(1)}`] as [RegExp, string]),
  ...APRES_TU.map(([f, m]) => [new RegExp(`(${debut}(?: \\p{L}+)? )${f}(?![\\p{L}])`, "giu"), `$1${m}`] as [RegExp, string]),
];

function accorder(t: string) {
  let r = t;
  for (const [re, m] of regles) r = r.replace(re, m);
  return r;
}

function parcourir(racine: Node) {
  const marche = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest("script,style,textarea,[contenteditable]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  for (let n = marche.nextNode(); n; n = marche.nextNode()) {
    const v = n.nodeValue ?? "";
    if (!v.trim()) continue;
    const a = accorder(v);
    if (a !== v) n.nodeValue = a;
  }
}

function lireSexe() {
  return document.cookie.match(/(?:^|; )alliee_sexe=([a-z]+)/)?.[1] ?? null;
}

export default function Genre() {
  useEffect(() => {
    let obs: MutationObserver | null = null;
    const demarrer = () => {
      parcourir(document.body);
      obs = new MutationObserver((liste) => {
        for (const m of liste) {
          if (m.type === "characterData") parcourir(m.target.parentNode ?? m.target);
          else m.addedNodes.forEach((n) => parcourir(n));
        }
      });
      obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    };
    const sexe = lireSexe();
    if (sexe === "homme") demarrer();
    else if (!sexe)
      fetch("/api/moi")
        .then((r) => r.json())
        .then(({ sexe: s }) => {
          document.cookie = `alliee_sexe=${s === "homme" || s === "femme" ? s : "inconnu"}; path=/; max-age=${s ? 31536000 : 3600}; samesite=lax`;
          if (s === "homme") demarrer();
        })
        .catch(() => {});
    return () => obs?.disconnect();
  }, []);
  return null;
}
