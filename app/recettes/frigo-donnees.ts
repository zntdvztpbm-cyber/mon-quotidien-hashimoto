// Menu « mon frigo » : aliments proposés, rattachés à la liste du vérificateur (« ref ») pour reprendre son avis par maladie.
export type Groupe = "proteine" | "feculent" | "legume" | "fruit" | "laitier" | "extra";
export type Tag = "viande" | "poisson" | "oeuf" | "lactose" | "laitier" | "fer" | "vitc" | "vitd" | "calcium" | "magnesium" | "omega3";

export type Ingredient = { id: string; label: string; ref: string; groupe: Groupe; grammes: number; unite?: string; tags: Tag[] };

export const GROUPES: { id: Groupe; titre: string }[] = [
  { id: "proteine", titre: "Viandes, poissons, œufs, légumineuses" },
  { id: "feculent", titre: "Féculents" },
  { id: "legume", titre: "Légumes" },
  { id: "fruit", titre: "Fruits" },
  { id: "laitier", titre: "Laitages et fromages" },
  { id: "extra", titre: "Placard" },
];

export const INGREDIENTS: Ingredient[] = [
  { id: "poulet", label: "Poulet ou dinde", ref: "Volaille nature", groupe: "proteine", grammes: 120, tags: ["viande"] },
  { id: "boeuf", label: "Bœuf ou steak haché", ref: "Viande rouge nature", groupe: "proteine", grammes: 120, tags: ["viande", "fer"] },
  { id: "porc", label: "Porc ou veau", ref: "Viande blanche nature", groupe: "proteine", grammes: 120, tags: ["viande"] },
  { id: "poisson-blanc", label: "Poisson blanc (cabillaud, colin…)", ref: "Poisson blanc nature", groupe: "proteine", grammes: 130, tags: ["poisson"] },
  { id: "poisson-gras", label: "Saumon, sardines ou maquereau", ref: "Poisson gras nature", groupe: "proteine", grammes: 120, tags: ["poisson", "vitd", "omega3"] },
  { id: "crevettes", label: "Crevettes", ref: "Crevettes et fruits de mer", groupe: "proteine", grammes: 120, tags: ["poisson"] },
  { id: "oeufs", label: "Œufs", ref: "Œufs", groupe: "proteine", grammes: 2, unite: "œufs", tags: ["oeuf", "vitd"] },
  { id: "tofu", label: "Tofu ferme", ref: "Tofu ferme", groupe: "proteine", grammes: 150, tags: ["fer", "calcium"] },
  { id: "lentilles", label: "Lentilles (cuites)", ref: "Lentilles", groupe: "proteine", grammes: 180, tags: ["fer"] },
  { id: "pois-chiches", label: "Pois chiches (cuits)", ref: "Pois chiches", groupe: "proteine", grammes: 160, tags: ["fer"] },
  { id: "haricots-rouges", label: "Haricots rouges (cuits)", ref: "Haricots rouges", groupe: "proteine", grammes: 160, tags: ["fer"] },

  { id: "riz", label: "Riz", ref: "Riz", groupe: "feculent", grammes: 150, unite: "g cuit", tags: [] },
  { id: "pates", label: "Pâtes", ref: "Pâtes de blé", groupe: "feculent", grammes: 180, unite: "g cuites", tags: [] },
  { id: "pates-sg", label: "Pâtes sans gluten", ref: "Pâtes sans gluten (riz ou maïs)", groupe: "feculent", grammes: 180, unite: "g cuites", tags: [] },
  { id: "quinoa", label: "Quinoa", ref: "Quinoa", groupe: "feculent", grammes: 150, unite: "g cuit", tags: ["fer", "magnesium"] },
  { id: "sarrasin", label: "Sarrasin", ref: "Sarrasin", groupe: "feculent", grammes: 150, unite: "g cuit", tags: ["fer", "magnesium"] },
  { id: "semoule", label: "Semoule", ref: "Semoule et couscous", groupe: "feculent", grammes: 150, unite: "g cuite", tags: [] },
  { id: "pdt", label: "Pommes de terre", ref: "Pomme de terre", groupe: "feculent", grammes: 200, tags: [] },
  { id: "patate-douce", label: "Patate douce", ref: "Patate douce", groupe: "feculent", grammes: 200, tags: [] },
  { id: "pain", label: "Pain", ref: "Pain de blé", groupe: "feculent", grammes: 60, tags: [] },

  { id: "courgette", label: "Courgette", ref: "Courgette", groupe: "legume", grammes: 150, tags: [] },
  { id: "carotte", label: "Carotte", ref: "Carotte", groupe: "legume", grammes: 150, tags: [] },
  { id: "tomate", label: "Tomate", ref: "Tomate", groupe: "legume", grammes: 150, tags: ["vitc"] },
  { id: "poivron", label: "Poivron rouge", ref: "Poivron rouge", groupe: "legume", grammes: 120, tags: ["vitc"] },
  { id: "epinards", label: "Épinards", ref: "Épinards", groupe: "legume", grammes: 120, tags: ["fer", "magnesium"] },
  { id: "brocoli", label: "Brocoli", ref: "Brocoli (têtes)", groupe: "legume", grammes: 150, tags: ["vitc"] },
  { id: "haricots-verts", label: "Haricots verts", ref: "Haricots verts", groupe: "legume", grammes: 150, tags: [] },
  { id: "champignons", label: "Champignons", ref: "Champignon de Paris", groupe: "legume", grammes: 120, tags: [] },
  { id: "salade", label: "Salade verte", ref: "Salade verte", groupe: "legume", grammes: 60, tags: [] },
  { id: "aubergine", label: "Aubergine", ref: "Aubergine", groupe: "legume", grammes: 150, tags: [] },
  { id: "chou-fleur", label: "Chou-fleur", ref: "Chou-fleur", groupe: "legume", grammes: 150, tags: ["vitc"] },
  { id: "poireau", label: "Poireau", ref: "Poireau", groupe: "legume", grammes: 150, tags: [] },
  { id: "concombre", label: "Concombre", ref: "Concombre", groupe: "legume", grammes: 120, tags: [] },
  { id: "potiron", label: "Potiron ou butternut", ref: "Potiron et butternut", groupe: "legume", grammes: 150, tags: [] },

  { id: "pomme", label: "Pomme", ref: "Pomme", groupe: "fruit", grammes: 1, unite: "pomme", tags: [] },
  { id: "banane", label: "Banane", ref: "Banane", groupe: "fruit", grammes: 1, unite: "banane", tags: [] },
  { id: "kiwi", label: "Kiwi", ref: "Kiwi", groupe: "fruit", grammes: 2, unite: "kiwis", tags: ["vitc"] },
  { id: "orange", label: "Orange", ref: "Orange", groupe: "fruit", grammes: 1, unite: "orange", tags: ["vitc"] },
  { id: "clementine", label: "Clémentines", ref: "Mandarine et clémentine", groupe: "fruit", grammes: 2, unite: "clémentines", tags: ["vitc"] },
  { id: "fraises", label: "Fraises", ref: "Fraise", groupe: "fruit", grammes: 150, tags: ["vitc"] },
  { id: "poire", label: "Poire", ref: "Poire", groupe: "fruit", grammes: 1, unite: "poire", tags: [] },

  { id: "yaourt", label: "Yaourt nature", ref: "Yaourt nature", groupe: "laitier", grammes: 125, tags: ["laitier", "lactose", "calcium"] },
  { id: "yaourt-sl", label: "Yaourt sans lactose", ref: "Lait et yaourt sans lactose", groupe: "laitier", grammes: 125, tags: ["laitier", "calcium"] },
  { id: "fromage-blanc", label: "Fromage blanc", ref: "Fromage blanc et ricotta", groupe: "laitier", grammes: 100, tags: ["laitier", "lactose", "calcium"] },
  { id: "comte", label: "Comté ou emmental", ref: "Comté", groupe: "laitier", grammes: 30, tags: ["laitier", "calcium"] },
  { id: "mozzarella", label: "Mozzarella", ref: "Mozzarella", groupe: "laitier", grammes: 60, tags: ["laitier", "lactose", "calcium"] },

  { id: "huile", label: "Huile d'olive", ref: "Huile d'olive", groupe: "extra", grammes: 10, tags: [] },
  { id: "citron", label: "Citron", ref: "Citron", groupe: "extra", grammes: 0.5, unite: "citron", tags: ["vitc"] },
  { id: "graines-courge", label: "Graines de courge", ref: "Graines de courge", groupe: "extra", grammes: 10, tags: ["magnesium"] },
  { id: "noix", label: "Noix", ref: "Noix nature", groupe: "extra", grammes: 15, tags: ["omega3"] },
  { id: "epices", label: "Herbes et épices", ref: "Herbes et épices pures", groupe: "extra", grammes: 0, tags: [] },
];
