// Rubriques des recettes : une page par rubrique, puis une page par sous-rubrique.
// accroche : petite phrase en italique sous le titre (présentation façon sommaire de magazine).
export type SousRubrique = { id: string; label: string; accroche?: string; sous?: { id: string; label: string; accroche?: string }[] };
export type Rubrique = { id: string; label: string; accroche: string; sous: SousRubrique[] };

export const RUBRIQUES: Rubrique[] = [
  {
    id: "petits-dejeuners",
    label: "Petits-déjeuners",
    accroche: "Pour bien commencer la journée",
    sous: [
      { id: "brunchs", label: "Brunchs", accroche: "Pour les matins qui prennent leur temps" },
      { id: "sales", label: "Salés", accroche: "Œufs, tartines et saveurs salées" },
      { id: "sucres", label: "Sucrés", accroche: "Porridges, bowls et tartines" },
    ],
  },
  {
    id: "repas",
    label: "Repas",
    accroche: "Midi et soir, d’ici et d’ailleurs",
    sous: [
      {
        id: "cuisine-du-monde",
        label: "Cuisine du monde",
        accroche: "Un tour du monde dans l’assiette",
        sous: [
          { id: "francaise", label: "Française", accroche: "Les classiques d’ici" },
          { id: "asiatique", label: "Asiatique", accroche: "Currys, woks et bouillons" },
          { id: "orientale", label: "Orientale", accroche: "Épices du Maghreb et du Levant" },
          { id: "mexicaine", label: "Mexicaine", accroche: "Saveurs relevées et colorées" },
          { id: "americaine", label: "Américaine", accroche: "Bowls et grands classiques" },
          { id: "africaine", label: "Africaine", accroche: "Plats mijotés et sauces" },
          { id: "caribeenne", label: "Caribéenne", accroche: "Saveurs des îles" },
        ],
      },
      { id: "de-saison", label: "C’est de saison", accroche: "Les produits du moment" },
      { id: "themes", label: "Thèmes", accroche: "Des idées pour chaque occasion" },
    ],
  },
  {
    id: "collations",
    label: "Collations",
    accroche: "Pour une petite faim",
    sous: [
      { id: "salees", label: "Salées", accroche: "Pour grignoter salé" },
      { id: "sucrees", label: "Sucrées", accroche: "Pour une envie de douceur" },
    ],
  },
  {
    id: "fait-maison",
    label: "Fait maison",
    accroche: "Les bases à préparer soi-même",
    sous: [
      { id: "pates", label: "Pâtes", accroche: "Faites maison" },
      { id: "compotes", label: "Compotes", accroche: "Des fruits, tout simplement" },
      { id: "confitures", label: "Confitures", accroche: "À ta façon" },
      { id: "pains", label: "Pains", accroche: "Pétris à la maison" },
      { id: "oleagineux", label: "Purées et pâtes d’oléagineux", accroche: "Amande, noisette, cacahuète…" },
      { id: "sauces", label: "Sauces", accroche: "Pour relever tes plats" },
      { id: "apero", label: "Apéro", accroche: "À partager" },
      { id: "granola", label: "Granola", accroche: "Croustillant, à ta façon" },
    ],
  },
];

export const trouverRubrique = (id: string) => RUBRIQUES.find((r) => r.id === id);
