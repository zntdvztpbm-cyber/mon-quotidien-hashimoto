import { adapterRecette, contraintesPour } from "./adaptation";

// Recettes (une par bloc) et choix de la recette offerte selon le régime et la maladie.
export type Regime = "sans-lactose" | "sans-gluten" | "sans-fodmap" | "vegetarien" | "vegan" | "paleo" | "keto" | "anti-inflammatoire" | "aucun";

// rubrique / sous : où la recette est rangée (voir app/recettes/rubriques.ts).
// phases : phases du cycle où la recette est mise en avant (menstruelle : fer + vitamine C ; lutéale : calcium, zinc, vitamine B6).
// portions : pour les préparations « fait maison » (pain…), la recette donne toujours ce nombre de portions,
// chacune de la taille conseillée pour la personne (part du besoin du déjeuner).
// sauf : régimes pour lesquels la recette n'a pas de version possible.
export type Recette = {
  titre: string;
  rubrique: string;
  sous: string;
  detail?: string;
  phases?: string[];
  tags: Regime[];
  ingredients: string[];
  etapes?: string[];
  astuce: string;
  portions?: { nombre: number; unite: string; part: number; partJour?: number; conseil?: number };
  // base : préparation qui sert à d'autres recettes (pâte à tarte…). Quantités fixes, calories pour 100 g et par part.
  // base.unite + base.part : un pain à trancher (part = part du déjeuner pour la portion conseillée).
  // tout : « le pain », « le pot »… ; conseil : portion conseillée fixe (ex. « 1 cuillère à soupe par tartine »).
  base?: { parts: number; pour: string; unite?: string; part?: number; tout?: string; conseil?: string };
  // seulementSi : visible uniquement quand l'une de ces contraintes s'applique (ex. pain de riz : sans gluten).
  seulementSi?: string[];
  sauf?: string[];
  // version : deux recettes d'un même groupe. La classique s'affiche sans régime renseigné,
  // sauf si une contrainte de exclutSi s'applique (ex. sans gluten) ou si elle contient des œufs crus
  // et que la personne est fragile ; sinon c'est l'autre version qui s'affiche.
  // avecRegime : la classique reste proposée (et adaptée) même quand un régime est renseigné.
  // pour : version réservée à ces contraintes (ex. keto, paléo), prioritaire sur l'autre version.
  version?: { groupe: string; classique: boolean; exclutSi?: string[]; avecRegime?: boolean; pour?: string[] };
  oeufsCrus?: boolean;
  // Appareils nécessaires (voir EQUIPEMENTS dans donnees.ts). « mixeur|blender » : l'un ou l'autre suffit.
  equipements?: string[];
  // sansAppareil : étapes réécrites quand la personne n'a pas cet appareil (ex. courge à la poêle sans four) ;
  // « mixeur|blender » : quand elle n'a aucun des deux.
  sansAppareil?: { appareil: string; etapes: [string, string][] }[];
  // aussi : autres rubriques où la recette apparaît.
  aussi?: { rubrique: string; sous: string; detail?: string }[];
};

// Pâte à crêpes : version au blé et version sans gluten (farine de riz et fécule), partagées par les recettes de crêpes.
const PATE_CREPES = {
  ble: [
    "Farine de blé T45 65 g",
    "Œufs (pâte à crêpes) 55 g",
    "Lait demi-écrémé 125 ml",
    "Sucre 5 g",
    "Huile neutre 3 g",
    "Sel 1 pincée",
  ],
  sansGluten: [
    "Farine de riz 45 g",
    "Fécule de pomme de terre 20 g",
    "Œufs (pâte à crêpes) 55 g",
    "Lait demi-écrémé 120 ml",
    "Sucre 5 g",
    "Huile neutre 3 g",
    "Sel 1 pincée",
  ],
};
const ETAPES_CREPES = {
  ble: [
    "Dans un saladier, mélange la farine, le sucre et le sel. Verse le lait petit à petit en fouettant pour éviter les grumeaux.",
    "Ajoute les œufs battus et l'huile, puis fouette jusqu'à obtenir une pâte lisse et fluide. S'il reste des grumeaux, un petit coup de mixeur plongeant les fait disparaître.",
    "Couvre et laisse reposer au moins 30 minutes au réfrigérateur.",
    "Fais chauffer une poêle antiadhésive légèrement huilée, verse une petite louche de pâte et incline aussitôt la poêle pour l'étaler en une couche fine.",
    "Laisse cuire environ 1 minute de chaque côté, puis continue jusqu'à la fin de la pâte, en la remuant rapidement entre deux crêpes.",
  ],
  sansGluten: [
    "Dans un saladier, mélange la farine de riz, la fécule, le sucre et le sel. Verse le lait petit à petit en fouettant pour éviter les grumeaux.",
    "Ajoute les œufs battus et l'huile, puis fouette jusqu'à obtenir une pâte lisse et fluide. S'il reste des grumeaux, un petit coup de mixeur plongeant les fait disparaître.",
    "Couvre et laisse reposer au moins 45 minutes au réfrigérateur.",
    "Avant de commencer, remue bien la pâte en raclant le fond : la fécule a tendance à s'y déposer. Si elle a trop épaissi, ajoute une cuillerée de lait.",
    "Fais chauffer une poêle antiadhésive légèrement huilée, verse une petite louche de pâte et incline aussitôt la poêle pour l'étaler en une couche fine.",
    "Laisse cuire environ 1 minute de chaque côté, puis continue jusqu'à la fin de la pâte, en la remuant rapidement entre deux crêpes.",
  ],
};
const ASTUCE_CREPES_SG = "La fécule rend les crêpes souples et la farine de riz les garde fines : elles se plient sans se casser.";

export const recettes: Recette[] = [
  {
    titre: "Bowl saumon, patate douce, épinards",
    equipements: ["plaques"],
    phases: ["menstruelle", "luteale"],
    rubrique: "repas",
    sous: "cuisine-du-monde",
    detail: "americaine",
    tags: ["anti-inflammatoire", "sans-gluten", "sans-lactose", "paleo"],
    ingredients: ["Saumon 120 g", "Patate douce 150 g", "Épinards 60 g", "Graines de courge 10 g", "Huile d'olive 10 g", "Curcuma 1 g", "Poivre noir 0,5 g", "Sel 1 g", "Citron ½"],
    astuce: "Le saumon apporte des oméga-3, bons pour le cœur, et de la vitamine D, utile aux os et aux défenses ; l'huile d'olive aide à l'absorber. Le fer des épinards et le magnésium des graines de courge aident à réduire la fatigue, et le citron fait mieux absorber le fer. Le curcuma contient de la curcumine, étudiée pour ses effets anti-inflammatoires, et le poivre la rend bien mieux assimilée.",
  },
  {
    titre: "Porridge de sarrasin, kiwi, noix",
    equipements: ["plaques"],
    phases: ["menstruelle"],
    rubrique: "petits-dejeuners",
    sous: "sucres",
    tags: ["vegan", "vegetarien", "sans-lactose", "sans-gluten", "sans-fodmap"],
    ingredients: ["Flocons de sarrasin 50 g", "Lait végétal au choix 200 ml (amande ou riz si tu évites les FODMAP)", "Kiwis en rondelles 160 g (environ 2)", "Noix 15 g", "Graines de chia 5 g", "Cannelle 1 g"],
    astuce: "Le sarrasin apporte du fer végétal, utile contre la fatigue, et la vitamine C du kiwi aide ton corps à bien l'absorber. Garde le thé ou le café à distance du repas : ils freinent l'absorption du fer.",
  },
  {
    titre: "Curry de lentilles corail et lait de coco",
    equipements: ["plaques"],
    phases: ["menstruelle"],
    rubrique: "repas",
    sous: "cuisine-du-monde",
    detail: "asiatique",
    tags: ["vegan", "vegetarien", "sans-lactose", "sans-gluten", "anti-inflammatoire"],
    ingredients: ["Lentilles corail 70 g (sec)", "Lait de coco 100 ml", "Poivron rouge 80 g", "Carotte 60 g", "Oignon 50 g", "Gingembre 5 g", "Curcuma 2 g", "Poivre 0,5 g", "Sel 1,5 g", "Persil frais 5 g"],
    astuce: "Les lentilles apportent du fer végétal, utile contre la fatigue, et la vitamine C du poivron et du persil aide à l'absorber. Le curcuma contient de la curcumine, étudiée pour ses effets anti-inflammatoires : le poivre et le lait de coco la rendent bien mieux assimilée.",
  },
  {
    titre: "Omelette courgette et chèvre, yaourt en dessert",
    equipements: ["plaques"],
    phases: ["luteale"],
    rubrique: "petits-dejeuners",
    sous: "sales",
    tags: ["vegetarien", "sans-gluten"],
    ingredients: ["Œufs 110 g", "Courgette 100 g", "Fromage de chèvre 30 g", "Ciboulette 3 g", "Huile d'olive 5 g", "Sel 1 g", "Poivre 0,5 g", "Salade 50 g", "Yaourt nature 125 g", "Graines de courge 10 g"],
    astuce: "Les œufs apportent de la vitamine D, et les graines de courge du magnésium, qui l'active. Ensemble, ils aident ton corps à absorber le calcium du yaourt et du fromage, pour des os solides.",
  },
  {
    titre: "Poulet rôti, quinoa, brocoli",
    equipements: ["four", "plaques"],
    phases: ["menstruelle"],
    rubrique: "repas",
    sous: "de-saison",
    detail: "hiver",
    tags: ["sans-gluten", "sans-lactose"],
    ingredients: ["Poulet 120 g", "Quinoa cuit 150 g", "Brocoli 100 g", "Huile d'olive 10 g", "Ail 3 g", "Persil 5 g", "Paprika 1 g", "Sel 1 g", "Poivre 0,5 g", "Citron ½", "Kiwi 80 g en dessert"],
    astuce: "Le fer de la viande s'absorbe facilement, et il aide aussi le corps à mieux absorber celui du quinoa, du brocoli et du persil. La vitamine C du brocoli, du citron et du kiwi renforce cet effet, utile contre la fatigue.",
  },
  {
    titre: "Pains burger moelleux à la pomme de terre",
    equipements: ["four", "plaques"],
    rubrique: "fait-maison",
    sous: "pains",
    tags: ["sans-gluten"],
    portions: { nombre: 6, unite: "pains", part: 0.25 },
    sauf: ["keto", "paleo"],
    ingredients: [
      "Farine mix pain sans gluten 190 g",
      "Pommes de terre 110 g",
      "Lait entier tiède 110 ml",
      "Beurre mou 22 g",
      "Œuf (pour lier) 20 g",
      "Sucre 6 g",
      "Levure sèche de boulanger sans gluten 4 g",
      "Psyllium 2 g",
      "Sel 2 g",
    ],
    etapes: [
      "Fais cuire les pommes de terre épluchées dans l'eau bouillante jusqu'à ce qu'elles soient tendres, écrase-les en purée et laisse-les refroidir.",
      "Mélange la levure et le sucre avec un tiers du lait tiède, puis laisse reposer 15 minutes : le mélange doit mousser.",
      "Dans un saladier, mets la farine, la purée froide, l'œuf, le sel et le psyllium. Ajoute le mélange à la levure et le reste du lait, puis pétris.",
      "Ajoute le beurre mou et pétris encore jusqu'à obtenir une pâte souple. Elle colle un peu, c'est normal.",
      "Couvre et laisse lever 1 heure dans un endroit tiède.",
      "Farine légèrement tes mains, partage la pâte en 6 boules égales et pose-les sur une plaque recouverte de papier cuisson. Laisse lever encore 40 minutes.",
      "Badigeonne-les d'un peu de lait pour qu'ils dorent, puis fais-les cuire 20 à 25 minutes à 180 °C.",
    ],
    astuce: "La purée de pomme de terre garde la mie moelleuse, et le psyllium, une fibre végétale, remplace l'élasticité que le gluten apporte d'habitude à la pâte.",
  },
  {
    titre: "Pains briochés à la patate douce",
    equipements: ["four"],
    rubrique: "fait-maison",
    sous: "pains",
    tags: ["vegetarien"],
    portions: { nombre: 8, unite: "pains", part: 0.25 },
    version: { groupe: "pains-patate-douce", classique: true, exclutSi: ["sans-gluten", "sans-fodmap"], avecRegime: true },
    sauf: ["keto", "paleo"],
    ingredients: [
      "Patate douce cuite 250 g",
      "Farine de blé T45 500 g",
      "Levure sèche de boulanger 7 g",
      "Œuf (pour lier) 55 g",
      "Beurre mou 30 g",
      "Sucre 12 g",
      "Sel 6 g",
      "Lait tiède 100 ml",
      "Jaune d'œuf pour dorer 1",
      "Graines de sésame (facultatif)",
    ],
    etapes: [
      "Fais cuire la patate douce épluchée à l'eau ou à la vapeur jusqu'à ce qu'elle soit très tendre, écrase-la en purée et laisse-la refroidir complètement.",
      "Dans un grand saladier, mélange la farine, la levure, le sucre et le sel. Ajoute la purée de patate douce et l'œuf.",
      "Verse le lait tiède petit à petit en pétrissant, puis incorpore le beurre mou. Pétris une dizaine de minutes : la pâte doit devenir souple, légère et à peine collante. Si elle reste trop ferme, ajoute encore un peu de lait.",
      "Couvre et laisse lever 2 heures dans un endroit tiède : la pâte doit doubler de volume.",
      "Partage la pâte en 8 boules, ou façonne une tresse, pose-les sur une plaque recouverte de papier cuisson et laisse-les lever encore 1 heure.",
      "Badigeonne-les de jaune d'œuf mélangé à un peu de lait, parsème de graines de sésame si tu veux, puis fais cuire 15 à 20 minutes à 180 °C, chaleur tournante.",
    ],
    astuce: "La patate douce rend la mie plus moelleuse et lui donne une jolie couleur dorée, avec une petite douceur naturelle.",
  },
  {
    titre: "Pains briochés à la patate douce",
    equipements: ["four"],
    rubrique: "fait-maison",
    sous: "pains",
    tags: ["vegetarien", "sans-gluten"],
    portions: { nombre: 8, unite: "pains", part: 0.25 },
    version: { groupe: "pains-patate-douce", classique: false },
    sauf: ["keto", "paleo"],
    ingredients: [
      "Patate douce cuite 250 g",
      "Farine mix pain sans gluten 500 g",
      "Psyllium 10 g",
      "Levure sèche de boulanger sans gluten 7 g",
      "Œuf (pour lier) 55 g",
      "Beurre mou 30 g",
      "Sucre 12 g",
      "Sel 6 g",
      "Lait tiède 180 ml",
      "Jaune d'œuf pour dorer 1",
      "Graines de sésame (facultatif)",
    ],
    etapes: [
      "Fais cuire la patate douce épluchée à l'eau ou à la vapeur jusqu'à ce qu'elle soit très tendre, écrase-la en purée et laisse-la refroidir complètement.",
      "Dans un grand saladier, mélange la farine, le psyllium, la levure, le sucre et le sel. Ajoute la purée de patate douce et l'œuf.",
      "Verse le lait tiède petit à petit en mélangeant, puis incorpore le beurre mou. Mélange environ 5 minutes : la pâte reste collante, c'est normal. Si elle est trop ferme, ajoute encore un peu de lait.",
      "Couvre et laisse lever 1 h 30 dans un endroit tiède : la pâte doit nettement gonfler.",
      "Mouille-toi légèrement les mains, partage la pâte en 8 boules et pose-les sur une plaque recouverte de papier cuisson. Laisse-les lever encore 45 minutes.",
      "Badigeonne-les de jaune d'œuf mélangé à un peu de lait, parsème de graines de sésame si tu veux, puis fais cuire 20 à 25 minutes à 180 °C, chaleur tournante.",
    ],
    astuce: "Le psyllium, une fibre végétale, donne à la pâte l'élasticité qui lui manque sans gluten. La patate douce, elle, garde la mie moelleuse et bien dorée.",
  },
  {
    titre: "Crêpes chocolat noir, banane et amandes",
    equipements: ["plaques"],
    rubrique: "petits-dejeuners",
    sous: "sucres",
    tags: ["vegetarien"],
    portions: { nombre: 3, unite: "crêpes", part: 1, partJour: 0.25 / 3, conseil: 3 },
    version: { groupe: "crepes-chocolat", classique: true, exclutSi: ["sans-gluten", "sans-fodmap"], avecRegime: true },
    sauf: ["keto", "paleo"],
    ingredients: [...PATE_CREPES.ble, "Chocolat noir 30 g", "Bananes 120 g", "Amandes effilées 15 g"],
    etapes: [...ETAPES_CREPES.ble, "Fais fondre le chocolat noir au bain-marie ou à feu très doux. Garnis chaque crêpe chaude d'un filet de chocolat, de rondelles de banane et d'amandes effilées, puis plie-la en quatre."],
    astuce: "Fais dorer les amandes effilées quelques minutes à sec dans la poêle avant de commencer : elles deviennent plus croquantes et plus parfumées.",
  },
  {
    titre: "Crêpes chocolat noir, banane et amandes",
    equipements: ["plaques"],
    rubrique: "petits-dejeuners",
    sous: "sucres",
    tags: ["vegetarien", "sans-gluten"],
    portions: { nombre: 3, unite: "crêpes", part: 1, partJour: 0.25 / 3, conseil: 3 },
    version: { groupe: "crepes-chocolat", classique: false },
    sauf: ["keto", "paleo"],
    ingredients: [...PATE_CREPES.sansGluten, "Chocolat noir 30 g", "Bananes 120 g", "Amandes effilées 15 g"],
    etapes: [...ETAPES_CREPES.sansGluten, "Fais fondre le chocolat noir au bain-marie ou à feu très doux. Garnis chaque crêpe chaude d'un filet de chocolat, de rondelles de banane et d'amandes effilées, puis plie-la en quatre."],
    astuce: ASTUCE_CREPES_SG,
  },
  {
    titre: "Crêpes à la crème de marrons et aux amandes",
    equipements: ["plaques"],
    rubrique: "collations",
    sous: "sucrees",
    tags: ["vegetarien"],
    portions: { nombre: 3, unite: "crêpes", part: 1, partJour: 0.1, conseil: 1 },
    version: { groupe: "crepes-marrons", classique: true, exclutSi: ["sans-gluten", "sans-fodmap"], avecRegime: true },
    sauf: ["keto", "paleo"],
    ingredients: [...PATE_CREPES.ble, "Crème de marrons 90 g", "Amandes effilées 15 g"],
    etapes: [...ETAPES_CREPES.ble, "Étale une fine couche de crème de marrons sur chaque crêpe chaude, parsème d'amandes effilées et plie-la en quatre. Les crêpes en plus se gardent 2 jours au réfrigérateur, bien emballées : c'est ta collation des jours suivants."],
    astuce: "Fais dorer les amandes effilées quelques minutes à sec dans la poêle avant de commencer : elles deviennent plus croquantes et plus parfumées.",
  },
  {
    titre: "Crêpes à la crème de marrons et aux amandes",
    equipements: ["plaques"],
    rubrique: "collations",
    sous: "sucrees",
    tags: ["vegetarien", "sans-gluten"],
    portions: { nombre: 3, unite: "crêpes", part: 1, partJour: 0.1, conseil: 1 },
    version: { groupe: "crepes-marrons", classique: false },
    sauf: ["keto", "paleo"],
    ingredients: [...PATE_CREPES.sansGluten, "Crème de marrons 90 g", "Amandes effilées 15 g"],
    etapes: [...ETAPES_CREPES.sansGluten, "Étale une fine couche de crème de marrons sur chaque crêpe chaude, parsème d'amandes effilées et plie-la en quatre. Les crêpes en plus se gardent 2 jours au réfrigérateur, bien emballées : c'est ta collation des jours suivants."],
    astuce: ASTUCE_CREPES_SG,
  },
  {
    titre: "Salade de fête, courge rôtie, lentilles et grenade",
    equipements: ["four|plaques"],
    sansAppareil: [
      {
        appareil: "four",
        etapes: [
          [
            "Préchauffe le four à 190 °C. Coupe la courge en dés et mets-les sur une plaque avec un filet d'huile d'olive, le thym et le zaatar. Fais rôtir 25 à 30 minutes.",
            "Coupe la courge en dés et fais-les revenir 15 à 20 minutes à feu moyen dans une poêle avec un filet d'huile d'olive, le thym et le zaatar, en remuant de temps en temps, jusqu'à ce que tout soit tendre et bien doré.",
          ],
        ],
      },
    ],
    rubrique: "repas",
    sous: "themes",
    detail: "noel",
    aussi: [{ rubrique: "repas", sous: "de-saison", detail: "automne" }],
    tags: ["vegetarien", "sans-gluten"],
    ingredients: [
      "Courge butternut 250 g",
      "Lentilles cuites 125 g",
      "Mâche 30 g",
      "Clémentine 70 g",
      "Grenade 50 g",
      "Fromage de brebis 50 g",
      "Noix 15 g",
      "Huile d'olive 15 g",
      "Jus de clémentine 15 ml",
      "Moutarde 5 g",
      "Thym et zaatar (1 c. à café)",
      "Sel et poivre",
    ],
    etapes: [
      "Préchauffe le four à 190 °C. Coupe la courge en dés et mets-les sur une plaque avec un filet d'huile d'olive, le thym et le zaatar. Fais rôtir 25 à 30 minutes.",
      "Pendant la cuisson, prépare la sauce : mélange le jus de clémentine, le reste de l'huile d'olive et la moutarde, puis sale et poivre.",
      "Coupe la clémentine en quartiers et récupère les graines de grenade.",
      "Dans un grand plat, dispose la mâche, les lentilles, la courge rôtie tiède, les fruits et les noix, puis le fromage émietté.",
      "Verse la sauce juste avant de servir.",
    ],
    astuce: "Verse la sauce au dernier moment : la mâche reste bien croquante.",
  },
  {
    titre: "Moelleux chocolat-châtaigne",
    equipements: ["four", "plaques|micro-ondes"],
    sansAppareil: [
      {
        appareil: "mixeur|blender",
        etapes: [["Mixe les marrons avec le lait jusqu'à obtenir une purée lisse.", "Écrase finement les marrons à la fourchette, puis mélange-les avec le lait jusqu'à obtenir une purée la plus lisse possible."]],
      },
    ],
    rubrique: "collations",
    sous: "sucrees",
    tags: ["vegetarien", "sans-gluten"],
    portions: { nombre: 12, unite: "parts", part: 1, partJour: 0.1, conseil: 1 },
    ingredients: [
      "Marrons entiers précuits 400 g",
      "Chocolat noir 200 g",
      "Œufs (gâteau) 165 g",
      "Lait demi-écrémé 100 ml",
      "Huile de coco 60 g",
      "Sirop de yacon, miel ou sirop d'érable 50 g",
      "Sel 1 pincée",
    ],
    etapes: [
      "Préchauffe le four à 170 °C et chemise un moule d'environ 20 cm de papier cuisson.",
      "Mixe les marrons avec le lait jusqu'à obtenir une purée lisse.",
      "Fais fondre le chocolat avec l'huile de coco au bain-marie, ou au micro-ondes par courtes périodes en remuant entre chaque.",
      "Dans un saladier, fouette les œufs avec le sirop ou le miel, puis ajoute la purée de marrons, le chocolat fondu et le sel. Verse dans le moule.",
      "Fais cuire 25 à 30 minutes : le centre doit rester fondant sans être liquide. Prolonge de quelques minutes si besoin, puis laisse refroidir avant de découper en 12 parts. Le moelleux se garde 3 jours au réfrigérateur ou 2 mois au congélateur, part par part, bien emballé : sors-en une la veille pour le lendemain.",
    ],
    astuce: "Sors le moelleux quand le centre tremble encore un peu : il finit de prendre en refroidissant et reste bien fondant.",
  },
  {
    titre: "Brownie croquant à la patate douce",
    equipements: ["four", "plaques|micro-ondes"],
    rubrique: "petits-dejeuners",
    sous: "sucres",
    tags: ["vegetarien", "sans-lactose"],
    portions: { nombre: 9, unite: "carrés", part: 1, partJour: 0.25 / 3, conseil: 3 },
    version: { groupe: "brownie-patate-douce", classique: true, exclutSi: ["keto"], avecRegime: true },
    ingredients: [
      "Purée de patate douce 250 g",
      "Farine 90 g",
      "Sirop d'érable 50 g",
      "Purée d'amande 30 g",
      "Sucre de coco 12 g",
      "Cacao en poudre non sucré 30 g",
      "Chocolat noir pour la pâte 25 g",
      "Œufs (gâteau) 110 g",
      "Levure chimique 5 g",
      "Pépites de chocolat 25 g",
      "Extrait de vanille 5 ml",
      "Sel 1 pincée",
      "Céréales de blé complet (type Weetabix) 30 g",
      "Chocolat noir pour le dessus 30 g",
      "Fleur de sel (facultatif)",
    ],
    etapes: [
      "Préchauffe le four à 180 °C et chemise un moule d'environ 20 × 20 cm de papier cuisson.",
      "Dans un saladier, mélange la purée de patate douce, le sirop d'érable, la purée d'amande, le sucre de coco et la vanille, puis ajoute les œufs battus.",
      "Fais fondre le chocolat de la pâte au bain-marie ou au micro-ondes et ajoute-le. Incorpore ensuite la farine, le cacao, la levure et le sel, puis les pépites de chocolat. Étale la pâte dans le moule.",
      "Pour le dessus croquant, fais fondre le chocolat du dessus et mélange-le avec les céréales émiettées. Répartis sur la pâte et parsème d'un peu de fleur de sel.",
      "Fais cuire 20 à 25 minutes, puis laisse refroidir avant de couper en 9 carrés. Ils se gardent 3 jours dans une boîte fermée.",
    ],
    astuce: "Le dessus enrobé de chocolat devient croquant à la cuisson, pendant que la patate douce garde l'intérieur fondant.",
  },
  {
    titre: "Brownie croquant au chocolat",
    equipements: ["four", "plaques|micro-ondes"],
    rubrique: "petits-dejeuners",
    sous: "sucres",
    tags: ["vegetarien", "sans-gluten", "keto"],
    portions: { nombre: 9, unite: "carrés", part: 1, partJour: 0.25 / 3, conseil: 3 },
    version: { groupe: "brownie-patate-douce", classique: false },
    ingredients: [
      "Poudre d'amande 120 g",
      "Huile de coco 50 g",
      "Purée d'amande 30 g",
      "Cacao en poudre non sucré 30 g",
      "Chocolat noir 85 % pour la pâte 50 g",
      "Œufs (gâteau) 110 g",
      "Levure chimique 5 g",
      "Extrait de vanille 5 ml",
      "Sel 1 pincée",
      "Amandes concassées 30 g",
      "Chocolat noir 85 % pour le dessus 30 g",
      "Fleur de sel (facultatif)",
    ],
    etapes: [
      "Préchauffe le four à 180 °C et chemise un moule d'environ 20 × 20 cm de papier cuisson.",
      "Fais fondre le chocolat de la pâte avec l'huile de coco au bain-marie ou au micro-ondes.",
      "Dans un saladier, mélange la purée d'amande et la vanille, puis ajoute les œufs battus et le chocolat fondu. Incorpore la poudre d'amande, le cacao, la levure et le sel. Étale la pâte dans le moule.",
      "Pour le dessus croquant, fais fondre le chocolat du dessus et mélange-le avec les amandes concassées. Répartis sur la pâte et parsème d'un peu de fleur de sel.",
      "Fais cuire 18 à 20 minutes, puis laisse refroidir avant de couper en 9 carrés. Ils se gardent 3 jours dans une boîte fermée.",
    ],
    astuce: "Sans sucre ajouté, ce brownie est peu sucré : c'est le chocolat à 85 % qui lui donne sa douceur.",
  },
  {
    titre: "Barres façon Snickers",
    equipements: ["mixeur|blender", "plaques|micro-ondes"],
    rubrique: "collations",
    sous: "sucrees",
    tags: ["vegetarien"],
    portions: { nombre: 12, unite: "barres", part: 1, partJour: 0.1, conseil: 1 },
    version: { groupe: "barres-cacahuetes", classique: true, exclutSi: ["keto"], avecRegime: true },
    ingredients: [
      "Farine d'avoine 100 g",
      "Protéine en poudre (vanille ou neutre) 40 g",
      "Purée de cacahuète pour la base 40 g",
      "Sirop d'érable 40 g",
      "Lait demi-écrémé 40 ml",
      "Dattes dénoyautées 120 g",
      "Purée de cacahuète pour le caramel 50 g",
      "Eau 40 ml",
      "Fleur de sel 1 pincée",
      "Cacahuètes grillées non salées 50 g",
      "Chocolat noir 70 % 150 g",
      "Huile de coco 5 g",
    ],
    etapes: [
      "Dans un saladier, mélange la farine d'avoine et la protéine en poudre. Ajoute la purée de cacahuète de la base et le sirop d'érable, puis le lait petit à petit, jusqu'à obtenir une pâte compacte.",
      "Tasse la pâte dans un moule rectangulaire recouvert de papier cuisson et place-le 15 minutes au congélateur.",
      "Mixe les dattes avec la purée de cacahuète du caramel, la fleur de sel et l'eau jusqu'à obtenir un caramel bien crémeux.",
      "Étale le caramel sur la base, ajoute les cacahuètes et appuie légèrement pour les enfoncer. Remets 1 heure au congélateur.",
      "Fais fondre le chocolat avec l'huile de coco. Coupe la préparation en 12 barres et trempe-les une à une dans le chocolat à l'aide de deux fourchettes.",
      "Pose les barres sur du papier cuisson et laisse le chocolat figer au moins 30 minutes au réfrigérateur. Elles se gardent 5 jours au réfrigérateur ou 2 mois au congélateur, dans une boîte fermée : sors-en une la veille pour le lendemain.",
    ],
    astuce: "Des dattes bien moelleuses donnent un caramel plus crémeux : si elles sont sèches, fais-les tremper 10 minutes dans de l'eau chaude avant de les mixer.",
  },
  {
    titre: "Barres façon Snickers",
    equipements: ["plaques|micro-ondes"],
    rubrique: "collations",
    sous: "sucrees",
    tags: ["vegetarien", "sans-gluten", "keto"],
    portions: { nombre: 12, unite: "barres", part: 1, partJour: 0.1, conseil: 1 },
    version: { groupe: "barres-cacahuetes", classique: false },
    ingredients: [
      "Poudre d'amande 100 g",
      "Protéine en poudre (vanille ou neutre) 40 g",
      "Purée de cacahuète pour la base 40 g",
      "Lait demi-écrémé 40 ml",
      "Purée de cacahuète pour la couche fondante 80 g",
      "Huile de coco pour la couche fondante 20 g",
      "Fleur de sel 1 pincée",
      "Cacahuètes grillées non salées 50 g",
      "Chocolat noir 85 % 150 g",
      "Huile de coco 5 g",
    ],
    etapes: [
      "Dans un saladier, mélange la poudre d'amande et la protéine en poudre. Ajoute la purée de cacahuète de la base, puis le lait petit à petit, jusqu'à obtenir une pâte compacte.",
      "Tasse la pâte dans un moule rectangulaire recouvert de papier cuisson et place-le 15 minutes au congélateur.",
      "Fais fondre l'huile de coco de la couche fondante, puis mélange-la avec la purée de cacahuète et la fleur de sel jusqu'à obtenir une crème lisse.",
      "Étale cette crème sur la base, ajoute les cacahuètes et appuie légèrement pour les enfoncer. Remets 1 heure au congélateur.",
      "Fais fondre le chocolat avec le reste de l'huile de coco. Coupe la préparation en 12 barres et trempe-les une à une dans le chocolat à l'aide de deux fourchettes.",
      "Pose les barres sur du papier cuisson et laisse le chocolat figer au moins 30 minutes au réfrigérateur. Elles se gardent 5 jours au réfrigérateur ou 2 mois au congélateur, dans une boîte fermée : sors-en une la veille pour le lendemain.",
    ],
    astuce: "Sans dattes ni sirop, ces barres sont peu sucrées : le chocolat à 85 % et la fleur de sel leur donnent tout leur goût.",
  },
  {
    titre: "Pain de riz sans farine",
    equipements: ["four", "mixeur|blender"],
    rubrique: "fait-maison",
    sous: "pains",
    tags: ["vegan", "vegetarien", "sans-gluten", "sans-lactose"],
    seulementSi: ["sans-gluten"],
    sauf: ["keto", "paleo"],
    base: { parts: 12, pour: "un pain", unite: "tranches", part: 0.25 },
    ingredients: [
      "Riz blanc (cru) 370 g",
      "Eau 240 ml",
      "Levure sèche de boulanger sans gluten 7 g",
      "Sucre 4 g",
      "Sel 6 g",
      "Huile d'olive 25 g",
      "Graines de sésame 10 g",
    ],
    etapes: [
      "La veille, mets le riz dans un saladier, couvre-le largement d'eau et laisse-le tremper toute la nuit.",
      "Le lendemain, égoutte le riz et mets-le dans le blender avec les 240 ml d'eau, la levure, le sucre, le sel et l'huile d'olive.",
      "Mixe jusqu'à obtenir une pâte parfaitement lisse, sans aucun grain.",
      "Verse dans un moule à cake recouvert de papier cuisson et parsème de graines de sésame. Couvre et laisse lever 45 minutes dans un endroit tiède.",
      "Fais cuire 50 minutes à 200 °C, puis laisse refroidir complètement avant de trancher. Il se garde 3 jours dans un torchon, ou 2 mois au congélateur en tranches.",
    ],
    astuce: "Trempé toute une nuit, le riz se mixe en une pâte lisse qui remplace la farine : ce pain ne contient aucune céréale avec du gluten.",
  },
  {
    titre: "Sablés choco-noisette",
    equipements: ["four"],
    rubrique: "collations",
    sous: "sucrees",
    tags: ["vegan", "vegetarien", "sans-lactose"],
    portions: { nombre: 5, unite: "biscuits fourrés", part: 1, partJour: 0.1, conseil: 1 },
    version: { groupe: "biscuits-coco", classique: true, exclutSi: ["sans-gluten", "sans-fodmap"], avecRegime: true },
    ingredients: [
      "Sucre 115 g",
      "Noix de coco râpée 100 g",
      "Farine de blé T55 130 g",
      "Sel 1 g",
      "Huile de coco 115 g",
      "Eau 40 ml",
      "Pâte à tartiner chocolat-noisette maison 100 g",
    ],
    etapes: [
      "Dans un saladier, mélange le sucre, la noix de coco râpée, la farine et le sel.",
      "Ajoute l'huile de coco, qui doit être molle comme un beurre pommade : fais-la fondre à moitié si elle est trop dure. Verse l'eau et mélange du bout des doigts jusqu'à former une boule de pâte.",
      "Étale la pâte sur 2 mm d'épaisseur entre deux feuilles de papier cuisson, puis place-la 30 minutes au réfrigérateur.",
      "Préchauffe le four à 170 °C. Découpe 10 disques de 8 cm avec un emporte-pièce ou un verre, et pose-les sur une plaque recouverte de papier cuisson.",
      "Fais cuire 15 à 20 minutes, jusqu'à ce qu'ils soient bien dorés. Laisse-les refroidir sur une grille : ils durcissent en refroidissant.",
      "Quand ils sont bien froids, étale une bonne cuillerée de pâte à tartiner chocolat-noisette sur 5 biscuits et recouvre-les avec les 5 autres. Fourrés, ils se gardent une semaine dans une boîte hermétique.",
    ],
    astuce: "L'huile de coco doit avoir la texture d'un beurre mou, ni liquide ni dure : la pâte se rassemble alors facilement et s'étale sans se casser.",
  },
  {
    titre: "Sablés choco-noisette",
    equipements: ["four"],
    rubrique: "collations",
    sous: "sucrees",
    tags: ["vegan", "vegetarien", "sans-lactose", "sans-gluten"],
    portions: { nombre: 5, unite: "biscuits fourrés", part: 1, partJour: 0.1, conseil: 1 },
    version: { groupe: "biscuits-coco", classique: false },
    ingredients: [
      "Sucre 115 g",
      "Noix de coco râpée 100 g",
      "Farine de riz 130 g",
      "Sel 1 g",
      "Huile de coco 115 g",
      "Eau 40 ml",
      "Pâte à tartiner chocolat-noisette maison 100 g",
    ],
    etapes: [
      "Dans un saladier, mélange le sucre, la noix de coco râpée, la farine et le sel.",
      "Ajoute l'huile de coco, qui doit être molle comme un beurre pommade : fais-la fondre à moitié si elle est trop dure. Verse l'eau et mélange du bout des doigts jusqu'à former une boule de pâte.",
      "Étale la pâte sur 2 mm d'épaisseur entre deux feuilles de papier cuisson, puis place-la 30 minutes au réfrigérateur.",
      "Préchauffe le four à 170 °C. Découpe 10 disques de 8 cm avec un emporte-pièce ou un verre, et pose-les sur une plaque recouverte de papier cuisson.",
      "Fais cuire 15 à 20 minutes, jusqu'à ce qu'ils soient bien dorés. Laisse-les refroidir sur une grille : ils durcissent en refroidissant.",
      "Quand ils sont bien froids, étale une bonne cuillerée de pâte à tartiner chocolat-noisette sur 5 biscuits et recouvre-les avec les 5 autres. Fourrés, ils se gardent une semaine dans une boîte hermétique.",
    ],
    astuce: "L'huile de coco doit avoir la texture d'un beurre mou, ni liquide ni dure : la pâte se rassemble alors facilement et s'étale sans se casser.",
  },
  {
    titre: "Pâte à tartiner chocolat-noisette",
    equipements: ["four|plaques", "blender|robot-cuiseur", "plaques|micro-ondes"],
    sansAppareil: [
      {
        appareil: "four",
        etapes: [["Préchauffe le four à 180 °C. Étale les noisettes sur une plaque et fais-les torréfier 10 minutes, jusqu'à ce que leur peau commence à se fendre.", "Fais torréfier les noisettes 5 à 8 minutes à sec dans une poêle, à feu moyen, en remuant souvent, jusqu'à ce que leur peau commence à se fendre."]],
      },
    ],
    rubrique: "fait-maison",
    sous: "pates-a-tartiner",
    tags: ["vegan", "vegetarien", "sans-lactose", "sans-gluten"],
    base: { parts: 19, pour: "un pot", unite: "cuillères à soupe", tout: "le pot", conseil: "1 cuillère à soupe (20 g) par tartine" },
    ingredients: [
      "Noisettes 200 g",
      "Chocolat noir 100 g",
      "Sucre 40 g",
      "Cacao en poudre non sucré 15 g",
      "Huile neutre 20 g",
      "Sel 1 pincée",
    ],
    etapes: [
      "Préchauffe le four à 180 °C. Étale les noisettes sur une plaque et fais-les torréfier 10 minutes, jusqu'à ce que leur peau commence à se fendre.",
      "Laisse-les tiédir, puis frotte-les dans un torchon propre pour retirer le plus de peau possible.",
      "Mixe les noisettes 8 à 10 minutes en raclant les bords de temps en temps : elles deviennent d'abord une poudre, puis une purée lisse et coulante.",
      "Fais fondre le chocolat au bain-marie ou au micro-ondes. Ajoute-le avec le sucre, le cacao, l'huile et le sel, puis mixe encore 1 à 2 minutes.",
      "Verse dans un pot en verre bien propre. Elle épaissit un peu en refroidissant et se garde 2 semaines dans un endroit frais, à l'abri de la chaleur.",
    ],
    astuce: "Ne t'arrête pas au stade de la poudre : en mixant plus longtemps, les noisettes libèrent leur huile et la pâte devient lisse.",
  },
  {
    titre: "Bagels aux graines",
    equipements: ["four"],
    rubrique: "fait-maison",
    sous: "pains",
    tags: ["vegetarien"],
    portions: { nombre: 6, unite: "bagels", part: 0.25 },
    version: { groupe: "bagels", classique: true, exclutSi: ["sans-gluten", "sans-fodmap", "keto", "paleo"], avecRegime: true },
    ingredients: [
      "Farine de blé T55 250 g",
      "Levure chimique 10 g",
      "Sel 3 g",
      "Yaourt grec 250 g",
      "Œuf pour dorer 1",
      "Mélange de graines (sésame, lin, tournesol) 20 g",
    ],
    etapes: [
      "Préchauffe le four à 190 °C et recouvre une plaque de papier cuisson.",
      "Dans un saladier, mélange la farine, la levure et le sel, puis ajoute le yaourt grec. Pétris quelques instants à la main jusqu'à obtenir une boule souple qui ne colle plus : ajoute un peu de farine si besoin.",
      "Partage la pâte en 6 boules. Aplatis chacune légèrement, perce le centre avec le doigt et agrandis le trou pour former un anneau.",
      "Badigeonne les bagels d'œuf battu et trempe le dessus dans les graines.",
      "Fais cuire 22 à 25 minutes, jusqu'à ce qu'ils soient bien dorés. Ils se gardent 2 jours dans un sac, ou 2 mois au congélateur.",
    ],
    astuce: "Grâce à la levure chimique, la pâte gonfle sans temps de levée : les bagels sont prêts en 40 minutes.",
  },
  {
    titre: "Bagels aux graines",
    equipements: ["four"],
    rubrique: "fait-maison",
    sous: "pains",
    tags: ["vegetarien", "sans-gluten", "keto", "paleo"],
    portions: { nombre: 6, unite: "bagels", part: 0.25 },
    version: { groupe: "bagels", classique: false, pour: ["keto", "paleo"] },
    ingredients: [
      "Poudre d'amande 150 g",
      "Psyllium 15 g",
      "Levure chimique 8 g",
      "Sel 2 g",
      "Œufs (gâteau) 110 g",
      "Vinaigre de cidre 10 ml",
      "Eau chaude 150 ml",
      "Œuf pour dorer 1",
      "Mélange de graines (sésame, lin, tournesol) 20 g",
    ],
    etapes: [
      "Préchauffe le four à 180 °C et recouvre une plaque de papier cuisson.",
      "Dans un saladier, mélange la poudre d'amande, le psyllium, la levure et le sel.",
      "Ajoute les œufs battus et le vinaigre, puis verse l'eau chaude en mélangeant. Laisse reposer 2 minutes : la pâte épaissit et devient malléable.",
      "Mouille-toi les mains, partage la pâte en 6 boules, aplatis-les légèrement et perce le centre pour former des anneaux.",
      "Badigeonne les bagels d'œuf battu et trempe le dessus dans les graines.",
      "Fais cuire 35 à 40 minutes, jusqu'à ce qu'ils sonnent creux quand tu tapes dessous. Ils se gardent 2 jours au réfrigérateur, ou 2 mois au congélateur.",
    ],
    astuce: "Au contact de l'eau chaude, le psyllium donne à la pâte une vraie texture de pain : c'est lui qui permet à la poudre d'amande de se tenir.",
  },
  {
    titre: "Bagels aux graines",
    equipements: ["four"],
    rubrique: "fait-maison",
    sous: "pains",
    tags: ["vegetarien", "sans-gluten"],
    portions: { nombre: 6, unite: "bagels", part: 0.25 },
    version: { groupe: "bagels", classique: false },
    sauf: ["keto", "paleo", "sans-fodmap"],
    ingredients: [
      "Farine de pois chiches 200 g",
      "Maïzena 100 g",
      "Psyllium 10 g",
      "Eau 75 ml",
      "Yaourt grec 200 g",
      "Sel 1 pincée",
      "Bicarbonate 2,5 g",
      "Vinaigre de cidre 5 ml",
      "Mélange de graines garanti sans gluten 20 g",
    ],
    etapes: [
      "Préchauffe le four à 180 °C et recouvre une plaque de papier cuisson.",
      "Mélange le psyllium avec l'eau et laisse-le gonfler quelques minutes : il forme un gel.",
      "Dans un saladier, mélange la farine de pois chiches, la maïzena, le sel et le bicarbonate. Ajoute le gel de psyllium, le yaourt grec et le vinaigre, puis mélange jusqu'à obtenir une pâte homogène. Elle colle un peu, c'est normal.",
      "Mouille-toi les mains, partage la pâte en 6 boules, aplatis-les légèrement et perce le centre pour former des anneaux.",
      "Trempe le dessus dans les graines et fais cuire 25 à 30 minutes. Ils se gardent 2 jours dans un sac, ou 2 mois au congélateur.",
    ],
    astuce: "Le psyllium remplace l'élasticité du gluten, et le bicarbonate, au contact du vinaigre, fait gonfler la pâte.",
  },
  {
    titre: "Cookies chocolat et cacahuètes",
    equipements: ["four"],
    rubrique: "collations",
    sous: "sucrees",
    tags: ["vegetarien"],
    portions: { nombre: 20, unite: "cookies", part: 1, partJour: 0.1, conseil: 1 },
    version: { groupe: "cookies-cacahuetes", classique: true, exclutSi: ["sans-gluten", "sans-fodmap", "keto", "paleo"], avecRegime: true },
    ingredients: [
      "Beurre demi-sel 110 g",
      "Cassonade 180 g",
      "Œufs (gâteau) 110 g",
      "Farine de blé T55 235 g",
      "Levure chimique 11 g",
      "Sel 2 g",
      "Chocolat au lait 80 g",
      "Cacahuètes 60 g",
    ],
    etapes: [
      "Sors le beurre 1 heure à l'avance, ou passe-le quelques secondes au micro-ondes : sa texture doit être celle d'une crème épaisse.",
      "Fouette le beurre avec la cassonade, puis incorpore les œufs battus.",
      "Ajoute la farine, la levure et le sel, et mélange à la maryse jusqu'à obtenir une pâte homogène et ferme.",
      "Concasse grossièrement le chocolat et ajoute-le à la pâte avec les cacahuètes.",
      "Filme la pâte à plat et place-la 30 minutes au réfrigérateur.",
      "Forme 20 boules de pâte, pose-les sur une plaque recouverte de papier cuisson et remets-les 30 minutes au frais.",
      "Fais cuire 13 à 15 minutes à 180 °C, jusqu'à ce que les bords soient dorés : le centre reste mou à la sortie du four et se raffermit en refroidissant.",
      "Les cookies se gardent 5 jours dans une boîte. Tu peux aussi congeler les boules de pâte crues et les cuire au fur et à mesure, directement sorties du congélateur, en ajoutant 2 à 3 minutes de cuisson.",
    ],
    astuce: "Ne cherche pas à les cuire jusqu'à ce que le centre soit ferme : c'est en refroidissant qu'ils prennent leur texture moelleuse.",
  },
  {
    titre: "Cookies chocolat et cacahuètes",
    equipements: ["four"],
    rubrique: "collations",
    sous: "sucrees",
    tags: ["vegetarien", "sans-gluten"],
    portions: { nombre: 20, unite: "cookies", part: 1, partJour: 0.1, conseil: 1 },
    version: { groupe: "cookies-cacahuetes", classique: false },
    sauf: ["keto", "paleo"],
    ingredients: [
      "Beurre demi-sel 110 g",
      "Cassonade 180 g",
      "Œufs (gâteau) 110 g",
      "Maïzena 55 g",
      "Fécule de tapioca 55 g",
      "Farine de riz 125 g",
      "Levure chimique sans gluten 11 g",
      "Sel 2 g",
      "Chocolat au lait 80 g",
      "Cacahuètes 60 g",
    ],
    etapes: [
      "Sors le beurre 1 heure à l'avance, ou passe-le quelques secondes au micro-ondes : sa texture doit être celle d'une crème épaisse.",
      "Fouette le beurre avec la cassonade, puis incorpore les œufs battus.",
      "Ajoute la maïzena, la fécule de tapioca, la farine de riz, la levure et le sel, et mélange à la maryse jusqu'à obtenir une pâte homogène et ferme.",
      "Concasse grossièrement le chocolat et ajoute-le à la pâte avec les cacahuètes.",
      "Filme la pâte à plat et place-la 30 minutes au réfrigérateur.",
      "Forme 20 boules de pâte, pose-les sur une plaque recouverte de papier cuisson et remets-les 30 minutes au frais.",
      "Fais cuire 13 à 15 minutes à 180 °C, jusqu'à ce que les bords soient dorés : le centre reste mou à la sortie du four et se raffermit en refroidissant.",
      "Les cookies se gardent 5 jours dans une boîte. Tu peux aussi congeler les boules de pâte crues et les cuire au fur et à mesure, directement sorties du congélateur, en ajoutant 2 à 3 minutes de cuisson.",
    ],
    astuce: "Ne cherche pas à les cuire jusqu'à ce que le centre soit ferme : c'est en refroidissant qu'ils prennent leur texture moelleuse.",
  },
  {
    titre: "Cookies chocolat et cacahuètes",
    equipements: ["four"],
    rubrique: "collations",
    sous: "sucrees",
    tags: ["vegetarien", "sans-gluten", "keto"],
    portions: { nombre: 20, unite: "cookies", part: 1, partJour: 0.1, conseil: 1 },
    version: { groupe: "cookies-cacahuetes", classique: false, pour: ["keto", "paleo"] },
    ingredients: [
      "Beurre demi-sel 110 g",
      "Extrait de vanille 5 ml",
      "Œufs (gâteau) 55 g",
      "Poudre d'amande 220 g",
      "Levure chimique 8 g",
      "Sel 1 g",
      "Chocolat noir 85 % 80 g",
      "Cacahuètes 60 g",
    ],
    etapes: [
      "Sors le beurre 1 heure à l'avance, ou passe-le quelques secondes au micro-ondes : sa texture doit être celle d'une crème épaisse.",
      "Fouette le beurre avec la vanille, puis incorpore l'œuf battu.",
      "Ajoute la poudre d'amande, la levure et le sel, et mélange à la maryse jusqu'à obtenir une pâte homogène.",
      "Concasse grossièrement le chocolat et ajoute-le à la pâte avec les cacahuètes.",
      "Filme la pâte à plat et place-la 30 minutes au réfrigérateur.",
      "Forme 20 boules de pâte, pose-les sur une plaque recouverte de papier cuisson et remets-les 30 minutes au frais.",
      "Fais cuire 13 à 15 minutes à 180 °C, jusqu'à ce que les bords soient dorés : le centre reste mou à la sortie du four et se raffermit en refroidissant.",
      "Les cookies se gardent 5 jours dans une boîte. Tu peux aussi congeler les boules de pâte crues et les cuire au fur et à mesure, directement sorties du congélateur, en ajoutant 2 à 3 minutes de cuisson.",
    ],
    astuce: "Sans sucre ajouté, ces cookies sont peu sucrés : le chocolat à 85 % leur donne leur douceur. Laisse-les bien refroidir avant de les déplacer, ils sont fragiles à la sortie du four.",
  },
  {
    titre: "Pâte feuilletée sans gluten",
    rubrique: "fait-maison",
    sous: "pates",
    tags: ["sans-gluten"],
    base: { parts: 6, pour: "une tarte" },
    version: { groupe: "pate-feuilletee", classique: false },
    sauf: ["keto", "paleo"],
    ingredients: [
      "Farine de riz 120 g",
      "Fécule de maïs ou de pomme de terre 80 g",
      "Psyllium blond 5 g",
      "Sel 5 g",
      "Eau froide 150 ml",
      "Beurre doux bien froid 200 g",
    ],
    etapes: [
      "La détrempe : dans un saladier, mélange la farine de riz, la fécule, le sel et le psyllium. Verse l'eau froide petit à petit en mélangeant jusqu'à obtenir une pâte homogène. Filme-la et laisse-la 1 heure au réfrigérateur : le psyllium a besoin de ce temps pour bien s'hydrater.",
      "Le beurre : place-le entre deux feuilles de papier cuisson et aplatis-le au rouleau en un carré d'environ 15 cm de côté. Remets-le au frais : il doit rester froid, mais assez souple pour se travailler sans casser.",
      "Étale la détrempe entre deux feuilles de papier cuisson, pose le carré de beurre au centre et rabats les bords de la pâte pour l'enfermer complètement.",
      "Premier tour : étale doucement la pâte en long rectangle, puis plie-la en trois comme une lettre. Filme-la et laisse-la 30 minutes au réfrigérateur.",
      "Deuxième tour : tourne la pâte d'un quart de tour, étale-la de nouveau en rectangle et plie-la en trois. Remets-la 30 minutes au frais avant de l'utiliser.",
      "Pour réussir : garde la pâte et le beurre bien froids, respecte les temps de repos, étale sans forcer sur le rouleau et travaille toujours entre deux feuilles de papier cuisson.",
    ],
    astuce: "Sans gluten, la pâte n'a pas de réseau élastique et se fissure facilement. Le psyllium, une fibre végétale, retient l'eau et lui redonne de la souplesse.",
  },
  {
    titre: "Pâte feuilletée maison",
    rubrique: "fait-maison",
    sous: "pates",
    tags: [],
    base: { parts: 6, pour: "une tarte" },
    version: { groupe: "pate-feuilletee", classique: true, exclutSi: ["sans-gluten", "sans-fodmap"] },
    ingredients: [
      "Farine de blé T45 250 g",
      "Sel 5 g",
      "Eau froide 125 ml",
      "Beurre doux bien froid 200 g",
    ],
    etapes: [
      "La détrempe : dans un saladier, mélange la farine et le sel. Ajoute l'eau froide petit à petit et rassemble la pâte du bout des doigts, sans trop la pétrir. Forme une boule, filme-la et laisse-la 30 minutes au réfrigérateur.",
      "Le beurre : place-le entre deux feuilles de papier cuisson et aplatis-le au rouleau en un carré d'environ 15 cm de côté. Remets-le au frais : il doit rester froid, mais assez souple pour se travailler sans casser.",
      "Étale la détrempe en croix sur un plan fariné, pose le carré de beurre au centre et rabats les quatre côtés de la pâte pour l'enfermer complètement.",
      "Premier et deuxième tours : étale la pâte en long rectangle, plie-la en trois comme une lettre, tourne-la d'un quart de tour et recommence. Filme-la et laisse-la 30 minutes au réfrigérateur.",
      "Troisième et quatrième tours : refais deux fois la même chose, puis remets la pâte 30 minutes au frais.",
      "Cinquième tour : étale, plie en trois une dernière fois et laisse reposer 30 minutes au frais avant d'utiliser la pâte.",
      "Pour réussir : garde la pâte et le beurre bien froids, farine légèrement le plan de travail et, si le beurre commence à ramollir, remets la pâte au frais avant de continuer.",
    ],
    astuce: "Ce sont les couches de beurre emprisonnées entre les couches de pâte qui font gonfler le feuilletage à la cuisson : plus tout reste froid, plus les feuillets se séparent bien.",
  },
  {
    titre: "Mousse aux châtaignes",
    equipements: ["mixeur|blender", "batteur|robot-patissier"],
    rubrique: "collations",
    sous: "sucrees",
    tags: ["vegan", "vegetarien", "sans-lactose", "sans-gluten"],
    version: { groupe: "mousse-chataignes", classique: false },
    // Chaque verrine vaut une collation (10 % du besoin du jour), même quand elle passe au petit-déjeuner.
    portions: { nombre: 4, unite: "verrines", part: 1, partJour: 0.1 },
    sauf: ["keto", "paleo", "sans-fodmap"],
    ingredients: [
      "Châtaignes cuites et pelées 250 g",
      "Boisson végétale au soja 250 ml",
      "Aquafaba (liquide d'une boîte de pois chiches) 120 ml",
      "Sirop d'érable 50 g",
      "Purée d'amande blanche 15 g (facultatif)",
      "Extrait de vanille 5 ml",
      "Sel 1 pincée",
    ],
    etapes: [
      "Si tu pars de châtaignes fraîches, entaille-les, fais-les cuire 20 à 25 minutes dans l'eau bouillante, puis retire les deux peaux. En bocal ou sous vide, rince-les et égoutte-les simplement.",
      "Mixe les châtaignes avec la boisson végétale, le sirop d'érable, la purée d'amande, la vanille et le sel jusqu'à obtenir une crème bien lisse.",
      "Dans un saladier très propre, fouette l'aquafaba au batteur électrique jusqu'à ce qu'il forme des pics fermes, comme des blancs en neige. Quelques gouttes de jus de citron l'aident à bien tenir.",
      "Incorpore la crème de châtaignes en trois fois, en soulevant doucement avec une maryse pour ne pas faire retomber la mousse.",
      "Répartis dans 4 verrines, couvre et laisse prendre au réfrigérateur au moins 2 heures, idéalement 4.",
    ],
    astuce: "L'aquafaba, le liquide des pois chiches en conserve, monte en neige comme des blancs d'œufs : c'est lui qui rend la mousse légère, sans œuf ni crème.",
  },
  {
    titre: "Mousse aux châtaignes",
    equipements: ["mixeur|blender", "batteur|robot-patissier"],
    rubrique: "collations",
    sous: "sucrees",
    tags: ["vegetarien", "sans-gluten"],
    version: { groupe: "mousse-chataignes", classique: true },
    oeufsCrus: true,
    portions: { nombre: 4, unite: "verrines", part: 1, partJour: 0.1 },
    ingredients: [
      "Châtaignes cuites et pelées 250 g",
      "Lait demi-écrémé 250 ml",
      "Blancs d'œufs 100 g",
      "Sirop d'érable 50 g",
      "Purée d'amande blanche 15 g (facultatif)",
      "Extrait de vanille 5 ml",
      "Sel 1 pincée",
    ],
    etapes: [
      "Si tu pars de châtaignes fraîches, entaille-les, fais-les cuire 20 à 25 minutes dans l'eau bouillante, puis retire les deux peaux. En bocal ou sous vide, rince-les et égoutte-les simplement.",
      "Mixe les châtaignes avec le lait, le sirop d'érable, la purée d'amande, la vanille et le sel jusqu'à obtenir une crème bien lisse.",
      "Dans un saladier très propre, fouette les blancs d'œufs (compte environ 35 g par blanc) avec la pincée de sel jusqu'à ce qu'ils forment des pics fermes. Quelques gouttes de jus de citron les aident à bien tenir.",
      "Incorpore la crème de châtaignes en trois fois, en soulevant doucement avec une maryse pour ne pas faire retomber la mousse.",
      "Répartis dans 4 verrines, couvre et laisse prendre au réfrigérateur au moins 2 heures, idéalement 4. Elles se gardent 24 heures au frais.",
    ],
    astuce: "Les blancs montés emprisonnent de l'air : c'est ce qui rend la mousse légère sans ajouter de crème.",
  },
];

// Recettes adaptées au régime et à la maladie de la personne (voir adaptation.ts) :
// chaque recette est réécrite pour elle, et seules celles qui ne peuvent pas l'être sont retirées.
// Maladies dont les traitements affaiblissent souvent les défenses : pas d'œufs crus.
const DEFENSES_FRAGILES = ["cancer", "lupus", "polyarthrite", "crohn", "rectocolite"];

// options.prendCollation = false : les collations passent au petit-déjeuner (sucrées → Sucrés, salées → Salés).
// options.grossesse : pas d'œufs crus non plus.
// options.sansEquipements : appareils que la personne n'a pas.
export function recettesPour(
  regimes?: string | string[],
  maladie?: string | string[],
  options: { prendCollation?: boolean; grossesse?: boolean; sansEquipements?: string[] | null } = {},
): Recette[] {
  const maladies = Array.isArray(maladie) ? maladie : maladie ? [maladie] : [];
  const liste = Array.isArray(regimes) ? regimes : regimes ? regimes.split(",") : [];
  const c = contraintesPour(liste, maladies);
  const sansRegime = !liste.some((x) => x && x !== "aucun");
  const fragile = !!options.grossesse || maladies.some((m) => DEFENSES_FRAGILES.includes(m));
  const classiqueOk = (r: Recette) =>
    (sansRegime || !!r.version?.avecRegime) && !(r.version?.exclutSi ?? []).some((x) => c.has(x as never)) && !(r.oeufsCrus && fragile);
  const manque = options.sansEquipements ?? [];
  return recettes
    .filter((r) => !r.seulementSi || r.seulementSi.some((x) => c.has(x as never)))
    .filter((r) => (r.equipements ?? []).every((e) => e.split("|").some((x) => !manque.includes(x))))
    .filter((r) => {
      if (!r.version) return !(r.oeufsCrus && fragile);
      const groupe = recettes.filter((x) => x.version?.groupe === r.version!.groupe);
      const classique = groupe.find((x) => x.version!.classique);
      if (classique && classiqueOk(classique)) return r === classique;
      // Sinon : la version réservée à une contrainte de la personne, ou à défaut l'autre version.
      const ciblee = groupe.find((x) => !x.version!.classique && (x.version!.pour ?? []).some((k) => c.has(k as never)));
      const choisie = ciblee ?? groupe.find((x) => !x.version!.classique && !x.version!.pour);
      return r === choisie;
    })
    .map((r) => (options.prendCollation !== false || r.rubrique !== "collations" ? r : { ...r, rubrique: "petits-dejeuners", sous: r.sous === "salees" ? "sales" : "sucres" }))
    .map((r) => {
      // Sans un appareil, on réécrit les étapes avec l'autre (avant l'adaptation au régime, qui les relit ensuite).
      const alt = (r.sansAppareil ?? []).filter((a) => a.appareil.split("|").every((x) => manque.includes(x)));
      if (!alt.length || !r.etapes) return r;
      let etapes = r.etapes;
      for (const a of alt) for (const [de, vers] of a.etapes) etapes = etapes.map((e) => (e === de ? vers : e));
      return { ...r, etapes };
    })
    .map((r) => adapterRecette(r, c)).filter((r): r is Recette => r !== null);
}

// La recette est-elle rangée à cet endroit (place principale ou « aussi ») ?
export function estDans(x: Recette, rubrique: string, sous?: string, detail?: string): boolean {
  return [{ rubrique: x.rubrique, sous: x.sous, detail: x.detail }, ...(x.aussi ?? [])].some(
    (p) => p.rubrique === rubrique && (sous === undefined || p.sous === sous) && (detail === undefined || p.detail === detail),
  );
}
