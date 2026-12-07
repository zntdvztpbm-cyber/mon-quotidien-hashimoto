// Rubriques des recettes : une page par rubrique, puis une page par sous-rubrique.
export type Rubrique = { id: string; label: string; sous: { id: string; label: string }[] };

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
      { id: "asiatique", label: "Asiatique" },
      { id: "italienne", label: "Italienne" },
      { id: "afro-caribeenne", label: "Afro-caribéenne" },
      { id: "francaise", label: "Française" },
      { id: "americaine", label: "Américaine" },
      { id: "soupes", label: "Soupes" },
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
    ],
  },
];

export const trouverRubrique = (id: string) => RUBRIQUES.find((r) => r.id === id);
