// Contenu de l'offre (page « Mon plan » et page d'offre) : lien de paiement, ce qui est inclus, questions fréquentes.
export const LIEN_PAIEMENT = "https://buy.stripe.com/test_7sY3cxeGFbjX31K4bS7g400";
export const EMAIL_CONTACT = "occhipintilou.lo@icloud.com";

export const inclus = [
  "Les recettes de ton régime, avec l’explication de chaque association de nutriments",
  "« Puis-je manger ça ? » : un avis vert, orange ou rouge pour tes aliments, avec scan de code-barres, adapté à ta maladie",
  "Ton journal de bord, sans limite : sommeil, repas, énergie, ressenti",
  "Toutes les cartes « Le savais-tu ? » pour comprendre ta maladie",
  "La Map : les restaurants, cafés, boulangeries et pâtisseries adaptés à ton régime autour de toi, avec les avis des membres",
  "Les nouvelles recettes ajoutées au fil du temps",
];

export const questions = [
  {
    q: "Est-ce que ça marche pour mon cas ?",
    r: "Alliée t’accompagne pour Hashimoto, Basedow, la maladie cœliaque, l’intestin irritable, Crohn, la rectocolite, le SOPK, le diabète de type 1 et 2, le lupus, la polyarthrite rhumatoïde, le psoriasis et le rhumatisme psoriasique. Les recettes s’adaptent à ton régime (sans lactose, sans gluten, sans FODMAP, végétarien, vegan, paléo, cétogène, anti-inflammatoire) et à ta situation, et tu peux combiner plusieurs régimes. Alliée accompagne ton quotidien, elle ne soigne pas et ne remplace pas le suivi de ton médecin.",
  },
  {
    q: "Combien de temps ça me prend ?",
    r: "Le journal se remplit en 30 secondes par jour. Les recettes sont pensées pour le quotidien, avec des ingrédients simples. Pour un aliment ou un produit, tu tapes son nom ou tu scannes le code-barres : l’avis s’affiche en quelques secondes.",
  },
  {
    q: "Et si je veux arrêter ?",
    r: `Tu arrêtes quand tu veux, sans justification. Écris-nous à ${EMAIL_CONTACT} : ton abonnement s’arrête avant le prochain prélèvement.`,
  },
  {
    q: "À quoi sert exactement ce que je paie ?",
    r: "À l’accès complet : les recettes de ton régime, « Puis-je manger ça ? » avec le scan de code-barres, le journal de bord sans limite, les cartes explicatives, la Map des lieux adaptés à ton régime avec les avis des membres, et les nouveautés.",
  },
];

