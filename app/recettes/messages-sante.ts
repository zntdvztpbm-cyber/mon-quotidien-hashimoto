// Messages sourcés affichés au-dessus des recettes, validés par Lou (décembre 2026).
// - MALADIE : quand la personne n'a pas de régime (ou pas de message pour son régime).
// - REGIME_MALADIE : ce que le régime choisi apporte (ou non) pour sa maladie.
// Chaque message ne parle que de sa propre maladie, sans comparaison.
export type Source = { label: string; url: string };
export type Message = { texte: string; sources: Source[] };

const doi = (d: string): Source => ({ label: "Source", url: `https://doi.org/${d}` });

export const MALADIE: Record<string, Message> = {
  hashimoto: {
    texte: "La maladie cœliaque est plus fréquente quand on a une maladie auto-immune de la thyroïde : environ 1 personne sur 62. Un dépistage peut se discuter avec ton médecin.",
    sources: [doi("10.1089/thy.2016.0108")],
  },
  basedow: {
    texte: "Trop d'iode peut aggraver une hyperthyroïdie : évite les algues et les compléments riches en iode sans avis médical. La maladie cœliaque est plus fréquente avec Basedow, parles-en à ton médecin.",
    sources: [doi("10.1016/j.eprac.2024.10.014"), doi("10.1089/thy.2016.0108")],
  },
  coeliaque: {
    texte: "Seule une alimentation strictement sans gluten, à vie, soigne la maladie cœliaque. Même des traces comptent. Toutes tes recettes sont sans gluten.",
    sources: [doi("10.1177/2050640619844125")],
  },
  sii: {
    texte: "Tes recettes sont pauvres en FODMAP : c'est l'approche alimentaire la plus efficace contre les douleurs et les ballonnements. Elle se suit quelques semaines, puis on réintroduit les aliments, idéalement avec un ou une diététicienne.",
    sources: [doi("10.1136/gutjnl-2021-325214")],
  },
  crohn: {
    texte: "Aucun régime ne soigne la maladie de Crohn. Sauf avis contraire de ton équipe soignante, les recommandations européennes conseillent de manger équilibré, comme tout le monde. Supprimer des aliments sans raison expose aux carences.",
    sources: [doi("10.1093/ecco-jcc/jjaf122")],
  },
  rectocolite: {
    texte: "Selon les recommandations européennes, une alimentation de type méditerranéen, avec peu de viande rouge et de charcuterie, peut aider à rester en rémission, en complément du traitement.",
    sources: [doi("10.1093/ecco-jcc/jjaf122")],
  },
  sopk: {
    texte: "Les recommandations internationales ne mettent en avant aucun régime en particulier. Privilégier des aliments à index glycémique bas (légumineuses, céréales complètes, légumes) peut un peu améliorer le sucre et l'insuline dans le sang, même si les preuves restent limitées.",
    sources: [doi("10.1093/ejendo/lvad096"), doi("10.1093/nutrit/nuac075")],
  },
  diabete1: {
    texte: "Les recommandations conseillent de privilégier légumes, légumineuses et céréales complètes, et de limiter les sucres ajoutés. Pour adapter ton traitement aux glucides d'un repas, vois avec ton équipe soignante.",
    sources: [doi("10.2337/dc26-S005")],
  },
  diabete2: {
    texte: "Les recommandations conseillent de privilégier légumes, légumineuses, céréales complètes et eau, et de limiter les sucres ajoutés, les céréales raffinées et les boissons sucrées.",
    sources: [doi("10.2337/dc26-S005")],
  },
  lupus: {
    texte: "Une étude a associé une alimentation méditerranéenne à un lupus moins actif : huile d'olive, fruits, légumes, poisson, et peu de viande rouge, de sucre et de pâtisseries.",
    sources: [doi("10.1093/rheumatology/keaa210")],
  },
  polyarthrite: {
    texte: "Dans plusieurs essais, une alimentation anti-inflammatoire a un peu diminué les douleurs, même si ces études restent de faible qualité.",
    sources: [doi("10.3390/nu13124221")],
  },
  psoriasis: {
    texte: "Une grande étude française a associé une alimentation de type méditerranéen à des formes de psoriasis moins sévères : légumes, fruits, légumineuses, céréales complètes, poisson et huile d'olive.",
    sources: [doi("10.1001/jamadermatol.2018.2127")],
  },
  "rhumatisme-psoriasique": {
    texte: "Les recommandations européennes conseillent une alimentation saine et équilibrée. En cas de surpoids, une étude a montré que perdre du poids calmait les articulations, les tendons et la peau.",
    sources: [doi("10.1136/annrheumdis-2021-222020"), doi("10.1186/s13075-019-1810-5")],
  },
};

export const REGIME_MALADIE: Record<string, Message> = {
  "psoriasis:sans-gluten": {
    texte: "Le sans gluten n'est conseillé que si une prise de sang montre des anticorps liés au gluten. Si tu n'as pas fait ce test, parles-en à ton médecin : il n'est fiable que si tu manges encore du gluten.",
    sources: [doi("10.1001/jamadermatol.2018.1412")],
  },
  "rhumatisme-psoriasique:sans-gluten": {
    texte: "Le sans gluten n'est conseillé que si une prise de sang montre des anticorps liés au gluten. Si tu n'as pas fait ce test, parles-en à ton médecin : il n'est fiable que si tu manges encore du gluten.",
    sources: [doi("10.1001/jamadermatol.2018.1412")],
  },
  "hashimoto:sans-lactose": {
    texte: "Une étude a trouvé une intolérance au lactose chez environ 3 personnes sur 4 ayant Hashimoto. Chez elles, réduire le lactose a fait baisser la TSH. Sans intolérance, l'intérêt n'est pas démontré, mais pense au calcium (boissons végétales enrichies, eaux riches en calcium).",
    sources: [doi("10.1007/s12020-013-0065-1")],
  },
  "hashimoto:sans-gluten": {
    texte: "La maladie cœliaque est plus fréquente quand on a Hashimoto : un dépistage peut se discuter avec ton médecin. Sans maladie cœliaque, les études sur le sans gluten sont petites et leurs résultats contradictoires, donc il n'est pas recommandé à toutes.",
    sources: [doi("10.3389/fendo.2023.1200372"), doi("10.3390/nu17213437")],
  },
  "hashimoto:vegetarien": {
    texte: "Une étude italienne a associé une alimentation riche en légumineuses, fruits, légumes et fruits à coque à moins d'auto-immunité thyroïdienne. Veille à varier tes sources de fer et de protéines.",
    sources: [doi("10.1089/thy.2020.0299")],
  },
  "hashimoto:vegan": {
    texte: "Dans une grande étude, l'alimentation vegan avait tendance à aller avec moins d'hypothyroïdie, sans que la différence soit significative. Elle demande de surveiller la vitamine B12, l'iode, le sélénium, le fer et le calcium : parles-en à ton médecin.",
    sources: [doi("10.3390/nu5114642"), doi("10.1080/10408398.2022.2107997")],
  },
  "hashimoto:paleo": {
    texte: "Une version stricte du paléo, le protocole auto-immun, a été testée sur 28 personnes avec Hashimoto pendant 12 semaines. Elles se sentaient moins mal, mais leurs anticorps anti-TPO n'ont pas baissé, ils ont même augmenté. Ce régime supprime beaucoup d'aliments : mieux vaut le faire avec un ou une diététicienne.",
    sources: [doi("10.26444/aaem/166263")],
  },
  "hashimoto:anti-inflammatoire": {
    texte: "Une étude sur 200 personnes a associé une alimentation de type méditerranéen à moins d'auto-immunité thyroïdienne et à moins de stress oxydatif.",
    sources: [doi("10.1089/thy.2020.0299")],
  },
  "hashimoto:sans-fodmap": {
    texte: "Ce régime a fait ses preuves contre les ballonnements et les douleurs de l'intestin irritable. Il se suit quelques semaines, puis on réintroduit les aliments, idéalement avec un ou une diététicienne.",
    sources: [doi("10.1136/gutjnl-2021-325214")],
  },
  "hashimoto:keto": {
    texte: "Dans un petit essai, trois semaines d'alimentation cétogène ont fait baisser la T3, une hormone thyroïdienne. Si tu suis ce régime, fais surveiller ta thyroïde par ton médecin.",
    sources: [doi("10.1371/journal.pone.0269440")],
  },
};

// Messages à afficher pour cette personne : pour chaque maladie, ceux de ses régimes actifs,
// sinon le message de la maladie.
export function messagesPour(maladies: string[], regimes: string[]): Message[] {
  const actifs = regimes.filter((r) => r && r !== "aucun");
  const sortie: Message[] = [];
  for (const m of maladies) {
    // Avec une maladie cœliaque, le sans gluten n'est pas un choix : pas de message qui le discute.
    const duRegime = actifs.filter((r) => !(r === "sans-gluten" && maladies.includes("coeliaque"))).map((r) => REGIME_MALADIE[`${m}:${r}`]).filter(Boolean);
    if (duRegime.length) sortie.push(...duRegime);
    else if (MALADIE[m]) sortie.push(MALADIE[m]);
  }
  return sortie;
}
