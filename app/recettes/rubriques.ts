// Rubriques des recettes : une page par rubrique, puis une page par sous-rubrique.
export type SousRubrique = { id: string; label: string; sous?: { id: string; label: string }[] };
export type Rubrique = { id: string; label: string; sous: SousRubrique[] };

export const RUBRIQUES: Rubrique[] = [
  {
    id: "petits-dejeuners",
    label: "Petits-déjeuners",
    sous: [
      { id: "brunchs", label: "Brunchs" },
      { id: "sales", label: "Salés" },
      { id: "sucres", label: "Sucrés" },
    ],
  },
  {
    id: "repas",
    label: "Repas",
    sous: [
      {
        id: "cuisine-du-monde",
        label: "Cuisine du monde",
        sous: [
          { id: "francaise", label: "Française" },
          { id: "asiatique", label: "Asiatique" },
          { id: "orientale", label: "Orientale" },
          { id: "mexicaine", label: "Mexicaine" },
          { id: "americaine", label: "Américaine" },
          { id: "africaine", label: "Africaine" },
          { id: "caribeenne", label: "Caribéenne" },
        ],
      },
      { id: "de-saison", label: "C’est de saison" },
      { id: "themes", label: "Thèmes" },
    ],
  },
  {
    id: "collations",
    label: "Collations",
    sous: [
      { id: "salees", label: "Salées" },
      { id: "sucrees", label: "Sucrées" },
    ],
  },
  {
    id: "fait-maison",
    label: "Fait maison",
    sous: [
      { id: "pates", label: "Pâtes" },
      { id: "compotes", label: "Compotes" },
      { id: "confitures", label: "Confitures" },
      { id: "pains", label: "Pains" },
      { id: "oleagineux", label: "Purées et pâtes d’oléagineux" },
      { id: "sauces", label: "Sauces" },
      { id: "apero", label: "Apéro" },
      { id: "granola", label: "Granola" },
    ],
  },
];

export const trouverRubrique = (id: string) => RUBRIQUES.find((r) => r.id === id);
