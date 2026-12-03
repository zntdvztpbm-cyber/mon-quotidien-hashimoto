export type Carte = {
  id: string;
  theme: string;
  titre: string;
  texte: string;
  essaye?: string;
  // Maladies concernées : ["*"] = visible pour toutes, sinon par ex. ["hashimoto"]
  maladies: string[];
};

export const maladies = [
  { id: "hashimoto", label: "Hashimoto (hypothyroïdie)", disponible: true },
  { id: "basedow", label: "Basedow (hyperthyroïdie)", disponible: true },
  { id: "coeliaque", label: "Maladie cœliaque", disponible: true },
  { id: "sopk", label: "SOPK (syndrome des ovaires polykystiques)", disponible: true },
] as const;

export const themes = [
  { id: "comprendre", titre: "Comprendre ta maladie", intro: "Pour remplacer la confusion par de la connaissance." },
  { id: "assiette", titre: "Ton assiette", intro: "Des choix simples, sans privation, pour soutenir ton énergie." },
  { id: "nutriments", titre: "Les bonnes associations", intro: "Bien associer les aliments aide ton corps à mieux profiter de ce que tu manges." },
  { id: "fatigue", titre: "Fatigue, stress et mental", intro: "Prendre soin de ton énergie et de ton équilibre." },
  { id: "organisation", titre: "T'organiser sans t'épuiser", intro: "Des routines douces pour protéger ton énergie." },
  { id: "gluten-lait", titre: "Gluten et produits laitiers", intro: "Les comprendre pour tester ce qui te convient, sans te priver à l'aveugle." },
  { id: "intestin", titre: "Ton intestin", intro: "Une grande partie de ton immunité s'y joue : voyons comment en prendre soin." },
  { id: "micro", titre: "Vitamines et minéraux", intro: "Ceux qui comptent pour ta santé, et comment les trouver dans ton assiette." },
  { id: "analyses", titre: "Analyses et suivi médical", intro: "Pour mieux comprendre tes résultats et préparer tes rendez-vous." },
  { id: "pese", titre: "Ce qui peut peser", intro: "Des repères simples, sans diaboliser aucun aliment." },
] as const;

export const cartes: Carte[] = [
  // ——— Comprendre ta maladie
  {
    id: "c1", maladies: ["hashimoto"], theme: "comprendre", titre: "Qu'est-ce que Hashimoto ?",
    texte: "La thyroïde est une glande en forme de papillon, en bas de ta gorge. Hashimoto est une maladie auto-immune : ton système immunitaire, qui te protège d'habitude des bactéries et des virus, se dérègle et prend ta thyroïde pour un intrus. L'inflammation qui en résulte diminue sa capacité à produire les hormones dont ton corps a besoin.",
  },
  {
    id: "c2", maladies: ["hashimoto"], theme: "comprendre", titre: "Pourquoi les symptômes sont si variés",
    texte: "La thyroïde est le chef d'orchestre de ton métabolisme : quand elle est sous pression, tout ralentit. D'où des symptômes souvent diffus : fatigue profonde, brouillard mental, métabolisme au ralenti, troubles digestifs, sensibilité au stress.",
    essaye: "Repère celui qui pèse le plus sur ton quotidien en ce moment : c'est là que tu porteras ton attention en premier.",
  },
  {
    id: "c3", maladies: ["hashimoto"], theme: "comprendre", titre: "Tu n'es pas paresseuse",
    texte: "Hashimoto ne se voit pas. Si tu es épuisée, ce n'est pas un manque de volonté : ton corps dépense beaucoup d'énergie à lutter silencieusement contre l'inflammation. Le brouillard mental, c'est un corps qui manque de carburant pour fonctionner à plein régime.",
  },
  {
    id: "c4", maladies: ["hashimoto"], theme: "comprendre", titre: "Chacune vit la maladie à sa façon",
    texte: "Niveau d'anticorps, mode de vie, stress, alimentation… tout influence la manière dont la maladie se manifeste. Certaines personnes sont surtout touchées côté digestion et humeur, d'autres côté articulations. Il n'existe pas de solution unique, mais il existe des pistes qui aident beaucoup.",
  },
  {
    id: "c5", maladies: ["*"], theme: "comprendre", titre: "Le carnet de bord, ton meilleur allié",
    texte: "Noter tes symptômes t'aide à voir à quels moments tu es la plus épuisée, et à en parler plus sereinement à ton médecin. Au bout de quelques semaines, des liens apparaissent : par exemple un repas lourd et tardif le soir, et un matin dans le brouillard.",
    essaye: "Pendant une semaine, note seulement deux choses : l'heure du coucher et ton énergie à 14 h.",
  },

  // ——— Ton assiette
  {
    id: "a1", maladies: ["*"], theme: "assiette", titre: "L'approche anti-inflammatoire, simplement",
    texte: "Ce n'est pas un régime extrême ni un remède miracle. C'est soutenir ton corps en limitant ce qui augmente l'inflammation (produits très transformés, trop de sucre, trop de gras) et en cuisinant plus de produits simples et naturels. Trois piliers : la simplicité, la qualité, le fait maison. Pas besoin d'être parfaite : être régulière suffit.",
  },
  {
    id: "a2", maladies: ["*"], theme: "assiette", titre: "Un légume vert à chaque assiette",
    texte: "Haricots verts, brocoli, courgette, épinards… selon la saison. Les fibres des légumes aident la digestion, réduisent les ballonnements et prolongent la satiété.",
    essaye: "Commence par ajouter un seul légume vert à ton repas de ce soir.",
  },
  {
    id: "a3", maladies: ["hashimoto", "basedow"], theme: "assiette", titre: "Remplacer sans supprimer",
    texte: "Plutôt que de tout supprimer, remplace : crème fraîche par de la crème de coco ou de soja, fromage blanc par un yaourt au lait de coco ou au soja, beurre par de l'huile d'olive. Et pour la farine blanche, essaie des farines plus riches en fibres : sarrasin, seigle, épeautre.",
  },
  {
    id: "a4", maladies: ["*"], theme: "assiette", titre: "Manger dans un ordre précis",
    texte: "Commence par les légumes ou crudités, puis les protéines, et termine par les féculents. Les fibres ralentissent l'absorption des sucres et aident à éviter les pics de glycémie, responsables des coups de barre en journée. Si tu mélanges protéines et féculents, ce n'est pas grave : l'essentiel est de commencer par les fibres.",
  },
  {
    id: "a5", maladies: ["*"], theme: "assiette", titre: "Les super-aliments à glisser dans tes plats",
    texte: "Edamame, graines de lin moulues, de chia, de chanvre, de courge, de sésame : ils apportent protéines végétales, oméga-3 et 6, fibres, magnésium, calcium, zinc, fer et antioxydants. Une petite cuillère dans tes préparations suffit.",
  },
  {
    id: "a6", maladies: ["*"], theme: "assiette", titre: "Épices et aromates : tes alliés",
    texte: "Cannelle : aide à réguler la glycémie. Curcuma : action anti-inflammatoire. Gingembre : anti-inflammatoire et digestif. Persil : riche en vitamine C, il aide à absorber le fer. Romarin : riche en antioxydants. Ail : bon pour le système cardiovasculaire et immunitaire.",
  },
  {
    id: "a7", maladies: ["*"], theme: "assiette", titre: "Légumineuses et petits poissons gras",
    texte: "Lentilles, pois chiches, haricots rouges : riches en fibres, en fer et en protéines, et plus faciles à digérer. Les sardines apportent sélénium, vitamine D, fer et oméga-3, là où le bœuf n'apporte surtout que du fer.",
  },
  {
    id: "a8", maladies: ["*"], theme: "assiette", titre: "Le fromage : lesquels choisir ?",
    texte: "Les fromages affinés (parmesan, emmental, comté, cheddar affiné) contiennent beaucoup moins de lactose, car l'affinage le transforme : ils sont plus digestes en petites quantités. Les fromages industriels (type fromage fondu ou préparations fromagères) sont à éviter. Certains fromages influencent l'énergie ou la digestion de façon très personnelle : observe ton corps.",
  },
  {
    id: "a9", maladies: ["*"], theme: "assiette", titre: "Sucre : y aller doucement",
    texte: "Arrête progressivement de sucrer ton thé : le palais s'habitue vite. Si tu dois sucrer une préparation, choisis une petite quantité de miel, sucre de coco, sirop d'érable ou dattes. Attention : même « naturels », ces sucres restent à consommer en petite quantité, comme les noix, amandes ou l'huile d'olive.",
  },
  {
    id: "a10", maladies: ["*"], theme: "assiette", titre: "Lire une étiquette en 5 secondes",
    texte: "Plus la liste d'ingrédients est longue, plus il y a de chances que l'aliment contienne des perturbateurs endocriniens. Fais toi-même tes collations (barres de céréales, granola, biscuits) plutôt que d'acheter des produits industriels.",
  },
  {
    id: "a11", maladies: ["hashimoto", "basedow", "coeliaque"], theme: "assiette", titre: "Tester un aliment, calmement",
    texte: "Plutôt que de tout supprimer d'un coup, isole un groupe d'aliments (par exemple les produits laitiers) pendant 10 jours et observe tes symptômes digestifs ou articulaires. Puis réintroduis-le doucement. Si tu préfères, choisis UN seul aliment quotidien qui te pèse et limite-le 7 jours en notant ton énergie.",
  },

  // ——— Les bonnes associations
  {
    id: "n1", maladies: ["*"], theme: "nutriments", titre: "Fer + vitamine C",
    texte: "La vitamine C aide ton corps à absorber le fer. Quelques idées : lentilles et poivrons rouges, poulet et brocoli, ou un kiwi en dessert.",
  },
  {
    id: "n2", maladies: ["*"], theme: "nutriments", titre: "Calcium + vitamine D",
    texte: "La vitamine D aide ton corps à fixer le calcium. Par exemple : un plat à base de saumon avec un yaourt en dessert. Sans laitages, associe-la à d'autres sources de calcium : sardines avec leurs arêtes, tofu au sel de calcium, chou kale ou brocoli.",
  },
  {
    id: "n3", maladies: ["*"], theme: "nutriments", titre: "Magnésium + vitamine D",
    texte: "Ces deux-là fonctionnent bien ensemble. Par exemple : du saumon avec quelques amandes concassées, ou des œufs avec des graines de courge parsemées.",
  },
  {
    id: "n4", maladies: ["*"], theme: "nutriments", titre: "Ce qui bloque le fer",
    texte: "Le calcium, le matcha, le thé, le café et l'excès de son de blé peuvent freiner l'absorption du fer. Évite de les prendre en même temps que tes repas riches en fer.",
  },
  {
    id: "n5", maladies: ["*"], theme: "nutriments", titre: "L'assiette qui fait tout toute seule",
    texte: "1 protéine (source de fer), des légumes colorés (vitamines et minéraux), 1 féculent (énergie), et une cuillère à soupe de bonne graisse (oméga-3 et 6, nécessaires à l'absorption des vitamines A, D, E et K). Tu associes naturellement les nutriments sans y penser.",
  },
  {
    id: "n6", maladies: ["hashimoto"], theme: "nutriments", titre: "Si les symptômes persistent",
    texte: "Les carences en fer et en vitamine D sont fréquentes avec une hypothyroïdie. Si tes symptômes persistent malgré ton traitement, demande à ton médecin de vérifier ton fer et ta vitamine D.",
  },

  // ——— Fatigue, stress et mental
  {
    id: "f1", maladies: ["hashimoto"], theme: "fatigue", titre: "Une fatigue qui n'a rien d'ordinaire",
    texte: "Ce n'est pas la fatigue d'une mauvaise nuit : c'est un épuisement profond, lié à l'inflammation et aux variations hormonales. Il ne s'agit pas de lutter contre ton corps, mais de collaborer avec lui.",
  },
  {
    id: "f2", maladies: ["*"], theme: "fatigue", titre: "La technique de la batterie",
    texte: "Ton énergie est une ressource précieuse qu'il faut budgétiser. Chaque matin, note ton énergie de 1 à 10. À 4, ne prévois pas une journée de tâches complexes : adapte tes attentes à la réalité du jour, pas à tes envies.",
    essaye: "Demain matin, donne une note à ta batterie avant de planifier ta journée.",
  },
  {
    id: "f3", maladies: ["*"], theme: "fatigue", titre: "Le tout ou rien est épuisant",
    texte: "Forcer les jours « avec » entraîne un contrecoup le lendemain, et finalement plus de jours « sans ». La progression n'est jamais linéaire : certains jours seront plus lourds, ce n'est pas un échec.",
  },
  {
    id: "f4", maladies: ["*"], theme: "fatigue", titre: "Le sommeil n'est pas négociable",
    texte: "C'est ton principal outil de réparation : se coucher une heure trop tard peut peser sur ta clarté mentale du lendemain. Éteins les écrans au moins 30 minutes avant de dormir (idéalement 1 h 30) et profite-en pour poser tes pensées sur papier.",
  },
  {
    id: "f5", maladies: ["hashimoto"], theme: "fatigue", titre: "Bouger doucement",
    texte: "S'immobiliser totalement n'aide pas. Marche, yoga, Pilates, natation : le mouvement doux soutient ton métabolisme sans mettre ton corps en état de stress. 15 minutes de marche stimulent la circulation et la digestion, et peuvent améliorer ton humeur. Les jours de fatigue, remplace la séance intense par du doux.",
  },
  {
    id: "f6", maladies: ["*"], theme: "fatigue", titre: "Respirer 3 minutes",
    texte: "Dès que le brouillard mental s'installe, ne force pas. Ferme les yeux, éloigne ton téléphone, inspire sur 5 secondes, expire sur 5 secondes, pendant 3 minutes. C'est simple et ça aide à apaiser le stress et à éclaircir les idées.",
  },
  {
    id: "f7", maladies: ["*"], theme: "fatigue", titre: "Accepter les jours sans",
    texte: "Il y aura toujours des jours plus difficiles. La culpabilité ne fait que prolonger la récupération. Ralentis, occupe-toi de petites choses à ton rythme, et dis simplement à ton entourage : « Aujourd'hui je suis particulièrement fatiguée, j'ai besoin d'un peu de calme. »",
  },

  // ——— T'organiser sans t'épuiser
  {
    id: "o1", maladies: ["*"], theme: "organisation", titre: "L'énergie plutôt que le temps",
    texte: "Toutes les heures ne se valent pas. Repère ta meilleure fenêtre (souvent le matin) pour les tâches qui demandent concentration ou effort, et garde l'après-midi pour les tâches légères.",
    essaye: "Chaque matin, liste 3 tâches indispensables. Le reste est du bonus.",
  },
  {
    id: "o2", maladies: ["*"], theme: "organisation", titre: "Le meal prep simplifié",
    texte: "Ne cherche pas à cuisiner pour toute la semaine. Choisis deux protéines, deux féculents et trois légumes, cuis en grande quantité et utilise-les pour les trois jours suivants. Tu gagnes du temps et de l'énergie mentale.",
  },
  {
    id: "o3", maladies: ["*"], theme: "organisation", titre: "La règle des trois ingrédients",
    texte: "Ce soir, tu es épuisée ? Une protéine rapide (œuf, sardines), deux poignées de légumes (frais ou surgelés) et un peu de bon gras (huile d'olive ou d'avocat). Nourrissant et prêt en 10 minutes.",
  },
  {
    id: "o4", maladies: ["hashimoto", "basedow", "coeliaque"], theme: "organisation", titre: "Écoute ta faim",
    texte: "Apprends à distinguer la vraie faim de la fatigue ou de l'ennui. Parfois un verre d'eau ou une tisane suffit à calmer une envie de sucre que ton cerveau interprète à tort.",
  },
  {
    id: "o5", maladies: ["*"], theme: "organisation", titre: "Une routine en 3 temps",
    texte: "Le matin : quelques grandes inspirations ventrales et un grand verre d'eau tempérée avant le café. En journée : une pause de déconnexion dès que le brouillard s'installe. Le soir : écrans éteints, préparation de la tenue ou du petit déjeuner du lendemain.",
  },
  {
    id: "o6", maladies: ["*"], theme: "organisation", titre: "Apprendre à dire non",
    texte: "Chaque engagement trop lourd puise dans une énergie que tu n'as pas. Il ne s'agit pas de t'isoler, mais de choisir : une sortie qui te fait du bien passe avant une corvée qui peut attendre. Tu n'as pas à te justifier outre mesure : « J'ai besoin de me reposer aujourd'hui pour être en forme pour la suite » suffit.",
  },
  {
    id: "o7", maladies: ["*"], theme: "organisation", titre: "Préparer tes rendez-vous médicaux",
    texte: "Tiens un carnet avec tes symptômes, tes analyses et tes questions : il t'aidera à mieux communiquer avec ton médecin et à suivre ton évolution.",
  },

  // ——— Gluten et produits laitiers
  {
    id: "g1", maladies: ["hashimoto"], theme: "gluten-lait", titre: "Gluten et Hashimoto : ce qu'on sait",
    texte: "La maladie cœliaque (une vraie réaction auto-immune au gluten) est plus fréquente chez les personnes qui ont Hashimoto. Une piste de recherche pourrait expliquer le lien : certaines protéines du gluten (la gliadine) ressemblent, par leur structure, à des protéines de notre propre corps, notamment une enzyme présente dans l'intestin et aussi dans la thyroïde. On parle de mimétisme moléculaire : les anticorps fabriqués contre le gluten pourraient alors, par inadvertance, s'attaquer aussi à la thyroïde. Cette explication reste une hypothèse, appuyée par des preuves indirectes, et elle ne concerne sans doute pas tout le monde. Côté pratique, les études sur le régime sans gluten sont peu nombreuses et petites, avec des résultats contradictoires sur les anticorps et sans effet démontré sur les hormones. Le sans gluten est donc une piste à tester, pas une règle. Si tu l'essaies, dis-le à ton médecin : la dose de ton traitement pourrait avoir besoin d'être ajustée.",
  },
  {
    id: "g2", maladies: ["hashimoto", "basedow"], theme: "gluten-lait", titre: "Cœliaque : le test avant de supprimer",
    texte: "Si tu as des troubles digestifs persistants, parles-en à ton médecin avant de supprimer le gluten. Le dépistage de la maladie cœliaque doit se faire tant que tu en manges encore : sans gluten, le résultat peut être faussé.",
  },
  {
    id: "g3", maladies: ["hashimoto", "basedow"], theme: "gluten-lait", titre: "Tester le sans gluten, calmement",
    texte: "Si tu veux essayer, fais-le de façon simple : retire le gluten pendant quelques semaines, note ton énergie, ta digestion et ton sommeil dans ton journal, puis réintroduis-le et compare. Sans gluten ne veut pas dire sans plaisir : riz, sarrasin, millet, quinoa, pomme de terre, patate douce, châtaigne, légumineuses. Et attention aux produits « sans gluten » industriels, souvent très transformés.",
    essaye: "Note ton énergie à 14 h et ta digestion du soir pendant tout le test.",
  },
  {
    id: "g4", maladies: ["hashimoto"], theme: "gluten-lait", titre: "Lactose, allergie au lait : pas la même chose",
    texte: "L'intolérance au lactose est un problème de digestion (ballonnements, gaz, inconfort) : ton corps manque de l'enzyme qui digère le sucre du lait. L'allergie aux protéines du lait est une réaction immunitaire, bien différente. Une intolérance au lactose semble plus fréquente chez les personnes qui ont Hashimoto, alors ça vaut la peine d'observer ta digestion.",
  },
  {
    id: "g5", maladies: ["*"], theme: "gluten-lait", titre: "Tous les laitages ne contiennent pas autant de lactose",
    texte: "Les fromages à pâte dure affinés (parmesan, comté, emmental) en contiennent très peu. Les yaourts sont souvent mieux tolérés que le lait, car leurs ferments digèrent une partie du lactose. Le lait, les fromages frais et les crèmes en contiennent davantage. La mozzarella (de vache ou de bufflonne) fait exception : elle en contient très peu, alors que le lait de bufflonne en contient autant que le lait de vache. La mozzarella (y compris la mozzarella di bufala) en contient très peu, moins de 1 g pour 100 g, mais pas zéro. Attention : le lait de bufflonne lui-même contient du lactose, à peu près comme le lait de vache. Tu peux aussi trouver des produits sans lactose, ou des alternatives végétales.",
  },
  {
    id: "g6", maladies: ["*"], theme: "gluten-lait", titre: "Sans laitages, où trouver le calcium ?",
    texte: "Sans laitages, tes apports en calcium se construisent ailleurs. Les meilleures sources : les sardines en conserve avec leurs arêtes, le tofu préparé au sel de calcium (vérifie l'étiquette : sulfate de calcium ou E 516), le chou kale, le chou chinois et le brocoli, bien absorbés. En complément : sésame, amandes, figues séchées, légumineuses, et les eaux minérales riches en calcium (plus de 300 mg par litre). Les boissons végétales enrichies en calcium peuvent aussi aider. Attention : les épinards et les blettes contiennent du calcium, mais ton corps l'absorbe très mal. Un adulte a besoin d'environ 950 mg de calcium par jour : sans laitages, c'est plus difficile à atteindre, n'hésite pas à en parler à ton médecin ou à un diététicien.",
  },

  // ——— Ton intestin
  {
    id: "i1", maladies: ["*"], theme: "intestin", titre: "Ton intestin, bien plus qu'un tube",
    texte: "Ton intestin héberge des milliers de milliards de bactéries (le microbiote) et une grande partie de tes cellules immunitaires. Il communique aussi avec ton cerveau par le nerf vague. C'est pour ça qu'il joue sur la digestion, mais aussi sur l'immunité, l'humeur et l'énergie.",
  },
  {
    id: "i2", maladies: ["hashimoto", "basedow"], theme: "intestin", titre: "Nourrir ton microbiote",
    texte: "Tes bactéries se nourrissent de fibres. Plus ton alimentation est variée en végétaux (légumes, fruits, légumineuses, céréales complètes, noix, graines, herbes), plus ton microbiote est diversifié. Augmente doucement les fibres : trop vite, elles peuvent causer des ballonnements.",
    essaye: "Ajoute une nouvelle sorte de végétal à ta semaine : une légumineuse, un légume ou une graine.",
  },
  {
    id: "i3", maladies: ["hashimoto", "basedow"], theme: "intestin", titre: "Les aliments fermentés",
    texte: "Yaourt nature, kéfir, choucroute crue, kimchi, miso : ils apportent des ferments vivants qui peuvent soutenir ton microbiote. Commence par de petites quantités pour voir comment tu les tolères.",
  },
  {
    id: "i4", maladies: ["hashimoto", "basedow", "coeliaque"], theme: "intestin", titre: "Perméabilité intestinale : une piste à garder en tête",
    texte: "La paroi de ton intestin laisse passer les nutriments et bloque ce qui ne doit pas entrer. Des chercheurs étudient un lien possible entre une paroi plus perméable et certaines maladies auto-immunes. C'est un sujet de recherche encore en débat, et il n'existe pas de test fiable à faire soi-même. Ce qui aide dans tous les cas : une alimentation variée et peu transformée, un bon sommeil, la gestion du stress, et modérer l'alcool.",
  },
  {
    id: "i5", maladies: ["*"], theme: "intestin", titre: "Probiotiques, compléments : demande conseil",
    texte: "Les compléments (probiotiques, détox, « cures » pour l'intestin) ne conviennent pas à tout le monde et leur efficacité varie. Mieux vaut commencer par l'alimentation, et en parler à ton médecin ou à un professionnel de santé avant de prendre quoi que ce soit.",
  },
  {
    id: "i6", maladies: ["*"], theme: "intestin", titre: "Quand consulter pour tes troubles digestifs",
    texte: "Parle à ton médecin si tu as du sang dans les selles, une perte de poids inexpliquée, des douleurs fortes ou qui réveillent la nuit, une diarrhée ou une constipation qui dure, ou si ça te gêne au quotidien. Le journal de bord t'aide à décrire précisément ce que tu ressens.",
  },

  // ——— Vitamines et minéraux
  {
    id: "m1", maladies: ["hashimoto"], theme: "micro", titre: "Ton traitement et tes repas",
    texte: "La lévothyroxine s'absorbe mieux à jeun. Le café, le calcium, le fer, certains compléments et le soja peuvent en réduire l'absorption. On conseille souvent de la prendre à jeun, avec de l'eau, puis d'attendre avant de manger ou de boire un café, et d'espacer de plusieurs heures les compléments de calcium ou de fer. Suis toujours les consignes de ton médecin ou de ton pharmacien, c'est eux qui connaissent ton traitement.",
  },
  {
    id: "m2", maladies: ["hashimoto", "basedow", "coeliaque"], theme: "micro", titre: "La vitamine D",
    texte: "Une carence en vitamine D est fréquente, surtout en hiver et chez les personnes avec une maladie auto-immune. Elle peut peser sur la fatigue et les os. Tu en trouves dans les poissons gras, les œufs et un peu au soleil. Pour savoir si tu en manques, il faut une prise de sang : parles-en à ton médecin plutôt que de te supplémenter seule.",
  },
  {
    id: "m3", maladies: ["hashimoto", "basedow"], theme: "micro", titre: "Le magnésium",
    texte: "Il intervient dans l'énergie, les muscles et le sommeil. Tu en trouves dans les amandes, graines de courge, légumineuses, céréales complètes, chocolat noir, légumes verts. En complément, certaines formes ou doses peuvent causer des troubles digestifs : demande conseil avant d'en prendre.",
  },
  {
    id: "m4", maladies: ["hashimoto"], theme: "micro", titre: "Le zinc et le sélénium",
    texte: "Ces deux minéraux participent au fonctionnement de la thyroïde. Le zinc se trouve dans les graines de courge, les légumineuses, les œufs, la viande, les fruits de mer. Le sélénium dans les noix du Brésil (1 ou 2 par jour suffisent), les poissons, les œufs. Évite les compléments sans avis médical : un excès peut être nocif.",
  },
  {
    id: "m5", maladies: ["*"], theme: "micro", titre: "Les oméga-3",
    texte: "Ces graisses font partie d'une alimentation anti-inflammatoire. Vise les poissons gras (sardines, maquereau, saumon, hareng) deux fois par semaine. Côté végétal : graines de lin moulues, de chia, noix, huile de colza.",
  },
  {
    id: "m6", maladies: ["*"], theme: "micro", titre: "Le fer",
    texte: "Une carence en fer est fréquente et peut aggraver la fatigue. Pour le vérifier, il faut une prise de sang (ferritine). Pour bien absorber le fer des aliments, associe-le à de la vitamine C, et évite de prendre en même temps thé, café ou produits laitiers.",
  },
  {
    id: "m7", maladies: ["hashimoto"], theme: "micro", titre: "L'iode : ni trop, ni pas assez",
    texte: "L'iode est indispensable à la thyroïde, mais dans Hashimoto, un excès peut être mal toléré. Les algues (nori, wakamé, kombu) en contiennent beaucoup, parfois à des doses très variables. Pas de complément d'iode ni de grosses quantités d'algues sans l'avis de ton médecin.",
  },

  // ——— Analyses et suivi médical
  {
    id: "an1", maladies: ["*"], theme: "analyses", titre: "« Tout est normal » : que veut dire cette phrase ?",
    texte: "Un résultat « dans la norme » veut dire qu'il est dans la fourchette de la population. Ça ne dit pas toujours comment toi tu te sens. Si tu as des symptômes malgré des analyses normales, ce n'est pas dans ta tête : dis-le à ton médecin, avec des exemples précis.",
  },
  {
    id: "an2", maladies: ["hashimoto"], theme: "analyses", titre: "Les analyses à connaître",
    texte: "La TSH est le principal examen de suivi du traitement. Les anticorps anti-TPO confirment le côté auto-immun. Selon tes symptômes, ton médecin peut aussi doser le fer (ferritine), la vitamine D, la B12. Ces examens se demandent à ton médecin, c'est lui qui décide de ce qui est utile pour toi.",
  },
  {
    id: "an3", maladies: ["*"], theme: "analyses", titre: "Préparer ton rendez-vous",
    texte: "Note avant d'y aller : tes symptômes principaux, depuis quand, ce qui les améliore ou les aggrave, tes traitements et compléments, et 2 ou 3 questions. Ton journal de bord est parfait pour ça : tu peux le montrer.",
    essaye: "Écris tes 3 questions prioritaires avant ton prochain rendez-vous.",
  },
  {
    id: "an4", maladies: ["hashimoto"], theme: "analyses", titre: "Ne change jamais ton traitement seule",
    texte: "Ne modifie pas et n'arrête pas ta lévothyroïde ni aucun autre médicament sans l'avis de ton médecin, même si tu te sens mieux. L'alimentation et le mode de vie accompagnent ton traitement, ils ne le remplacent pas.",
  },

  // ——— Ce qui peut peser
  {
    id: "p1", maladies: ["*"], theme: "pese", titre: "Les produits ultra-transformés",
    texte: "Plats préparés, biscuits, céréales sucrées, charcuteries, boissons sucrées : ils sont riches en sucres, en graisses de mauvaise qualité et en additifs, et pauvres en fibres. Ils n'ont rien d'interdit, mais plus ils prennent de place dans ton assiette, moins il y en a pour le reste. Regarde la liste d'ingrédients : plus elle est courte, mieux c'est.",
  },
  {
    id: "p2", maladies: ["*"], theme: "pese", titre: "Sucres ajoutés et pics de glycémie",
    texte: "Après un repas très sucré, la glycémie monte vite puis redescend, avec un coup de fatigue à la clé. Associer le sucré à des fibres, des protéines ou un repas complet atténue l'effet. Pour réduire, fais-le par étapes : moins de sucre dans le thé, des collations faites maison.",
  },
  {
    id: "p3", maladies: ["*"], theme: "pese", titre: "Alcool : à modérer",
    texte: "L'alcool perturbe le sommeil, fatigue le foie et irrite l'intestin. Si tu en consommes, fais-le occasionnellement et toujours avec de l'eau. Tu remarqueras peut-être l'effet sur ton énergie du lendemain : note-le dans ton journal.",
  },
  {
    id: "p4", maladies: ["hashimoto"], theme: "pese", titre: "Brocoli, chou, soja : faut-il les éviter ?",
    texte: "Les légumes crucifères (brocoli, chou, chou-fleur) contiennent des composés qui peuvent gêner la thyroïde en très grande quantité et crus. Dans une alimentation normale, et surtout cuits, il n'y a pas de raison de s'en priver : leurs fibres et vitamines sont précieuses. Pour le soja, c'est surtout le moment qui compte : évite d'en consommer juste à la prise de ton traitement.",
  },
  {
    id: "p5", maladies: ["hashimoto"], theme: "pese", titre: "Quand c'est l'anxiété ou le moral qui pèsent",
    texte: "Hashimoto peut jouer sur l'humeur : stress, anxiété, irritabilité, moral en baisse. Une thyroïde qui n'est pas bien équilibrée peut y contribuer, d'où l'intérêt d'en parler à ton médecin. Ça ne remplace pas l'aide d'un professionnel. Si tu as des idées noires, appelle le 3114 (numéro national de prévention du suicide, gratuit, 24 h sur 24).",
  },

  // ——— Cartes Basedow (hyperthyroïdie)
  {
    id: "b-c1", maladies: ["basedow"], theme: "comprendre", titre: "Qu'est-ce que la maladie de Basedow ?",
    texte: "C'est une maladie auto-immune : ton système immunitaire fabrique des anticorps qui stimulent ta thyroïde en permanence. Elle produit alors trop d'hormones thyroïdiennes : c'est l'hyperthyroïdie. Basedow en est la cause la plus fréquente (environ 3 cas sur 4), et l'hyperthyroïdie touche environ 8 fois plus de femmes que d'hommes.",
  },
  {
    id: "b-c2", maladies: ["basedow"], theme: "comprendre", titre: "Pourquoi tout s'accélère",
    texte: "Les hormones thyroïdiennes règlent le rythme de ton corps. En excès, tout accélère : cœur qui bat vite (palpitations), chaleur et sueurs, tremblements, nervosité, difficultés à dormir, selles plus fréquentes, perte de poids malgré un bon appétit, fatigue. Les règles peuvent être modifiées.",
    essaye: "Repère les 2 ou 3 symptômes qui te gênent le plus : ce sont ceux à suivre dans ton journal.",
  },
  {
    id: "b-c3", maladies: ["basedow"], theme: "comprendre", titre: "Ce n'est pas « dans ta tête »",
    texte: "La nervosité, l'anxiété, l'irritabilité et les nuits agitées peuvent venir directement de l'excès d'hormones. Ce n'est ni un manque de caractère ni de la fragilité. Ces signes s'apaisent en général quand ton taux d'hormones se normalise avec le traitement.",
  },
  {
    id: "b-c4", maladies: ["basedow"], theme: "comprendre", titre: "Chacune vit Basedow à sa façon",
    texte: "Certaines personnes ont surtout le cœur et la nervosité, d'autres la perte de poids ou la fatigue. La thyroïde peut aussi grossir (un goitre). Et parfois les yeux et la peau sont touchés. L'intensité varie d'une personne à l'autre et d'une période à l'autre.",
  },
  {
    id: "b-c5", maladies: ["basedow"], theme: "comprendre", titre: "Tes yeux : une particularité de Basedow",
    texte: "Basedow peut toucher les tissus autour des yeux (orbitopathie, ou ophtalmopathie thyroïdienne). C'est une manifestation auto-immune, pas seulement la conséquence de l'excès d'hormones. Signes possibles : yeux secs, sensation de sable, rougeurs, paupières gonflées, sensibilité à la lumière, douleur ou pression derrière les yeux, yeux qui paraissent plus proéminents, vision double ou floue. Elle peut apparaître avant, pendant ou après le diagnostic, et persister même quand tes hormones sont revenues à la normale. Le tabac est un facteur aggravant important. Signale tout changement de vision à ton médecin et demande un avis ophtalmologique dès qu'il y a des symptômes aux yeux. Une baisse de vision, un changement dans la perception des couleurs ou une douleur oculaire importante demandent une évaluation en urgence.",
  },
  {
    id: "b-c6", maladies: ["basedow"], theme: "comprendre", titre: "Le tabac : un vrai levier",
    texte: "Arrêter de fumer est recommandé à toutes les personnes atteintes de Basedow, avec ou sans atteinte des yeux, car le tabac aggrave l'atteinte oculaire. Ton médecin peut t'orienter vers une consultation de tabacologie. C'est un des gestes les plus utiles.",
  },
  {
    id: "b-c7", maladies: ["basedow"], theme: "comprendre", titre: "Le traitement, en bref",
    texte: "On commence en général par des médicaments antithyroïdiens, qui freinent la production d'hormones, souvent pendant 12 à 18 mois. Des bêtabloquants peuvent soulager les palpitations et les tremblements. Si la maladie revient ou persiste, ton médecin peut discuter d'autres options (iode radioactif ou chirurgie), qui entraînent souvent ensuite un traitement hormonal à vie. La décision se prend avec ton médecin.",
  },
  {
    id: "b-c8", maladies: ["basedow"], theme: "comprendre", titre: "Rémission et suivi",
    texte: "Après le traitement par médicaments, une partie des personnes entre en rémission. Pour décider d'arrêter, ton médecin regarde ta TSH et le taux de tes anticorps. Même en rémission, un suivi reste utile, car la maladie peut revenir.",
  },
  {
    id: "b-a1", maladies: ["basedow"], theme: "assiette", titre: "Ton corps a besoin de plus d'énergie",
    texte: "Quand la thyroïde s'emballe, ton métabolisme tourne plus vite : tu peux perdre du poids même en mangeant bien. Ne te prive pas : mange suffisamment, à heures régulières, avec des repas complets et des collations nourrissantes.",
  },
  {
    id: "b-a2", maladies: ["basedow"], theme: "assiette", titre: "Des protéines et de bonnes collations",
    texte: "Pour protéger tes muscles, mets une source de protéines à chaque repas (œufs, poisson, volaille, légumineuses, tofu, yaourt). Entre les repas, pense aux collations : yaourt nature, fruits, poignée d'oléagineux, houmous avec des crudités.",
    essaye: "Prépare à l'avance une collation par jour, pour ne pas sauter de prise.",
  },
  {
    id: "b-a3", maladies: ["basedow"], theme: "assiette", titre: "Boire, surtout avec la chaleur",
    texte: "Les sueurs et les selles plus fréquentes font perdre de l'eau. Bois régulièrement dans la journée : eau, tisanes sans stimulants, soupes. Garde une bouteille à portée de main.",
  },
  {
    id: "b-a4", maladies: ["basedow"], theme: "assiette", titre: "Crucifères et soja : pas de raison de les craindre",
    texte: "Brocoli, chou, chou-fleur, soja : dans une alimentation normale, rien ne justifie de les éviter. Ils apportent des fibres et des vitamines utiles. Ce qui compte pour ton cas, ce sont plutôt l'iode et la caféine (voir les cartes dédiées).",
  },
  {
    id: "b-n1", maladies: ["basedow"], theme: "nutriments", titre: "Tes os : calcium, vitamine D et activité adaptée",
    texte: "Une hyperthyroïdie qui dure peut diminuer la densité osseuse et augmenter le risque d'ostéoporose, car l'os se renouvelle trop vite. Assure tes apports en calcium : laitages si tu les tolères, sardines avec leurs arêtes, tofu au sel de calcium, chou kale, chou chinois, brocoli, sésame, amandes, eaux minérales riches en calcium. Pour la vitamine D, pense aux poissons gras, aux œufs et à un peu de soleil. Ton médecin peut doser ta vitamine D et te dire si une supplémentation est utile. Quand il t'y autorise, une activité physique progressive aide aussi à protéger tes os.",
  },
  {
    id: "b-n2", maladies: ["basedow"], theme: "nutriments", titre: "Le sélénium : pas pour tout le monde",
    texte: "Le sélénium est parfois étudié dans l'atteinte légère des yeux de Basedow. Cela ne veut pas dire que toutes les personnes qui ont Basedow doivent en prendre : son intérêt dépend du contexte et de ton état nutritionnel, et un excès peut être toxique. Côté alimentation, tu en trouves dans le poisson, les œufs et les noix du Brésil (1 ou 2 par jour au maximum, elles sont très riches). Pas de complément sans avis médical.",
  },
  {
    id: "b-n3", maladies: ["basedow"], theme: "nutriments", titre: "Si tes symptômes persistent",
    texte: "Si malgré ton traitement tu as encore des palpitations, une perte de poids, une nervosité ou une grande fatigue, dis-le à ton médecin. Il pourra contrôler ta TSH, ta T4 libre et tes anticorps, et ajuster la dose. Il peut aussi vérifier d'éventuelles carences (vitamine D, fer).",
  },
  {
    id: "b-f1", maladies: ["basedow"], theme: "fatigue", titre: "Épuisée mais agitée",
    texte: "C'est un paradoxe fréquent avec Basedow : tu es fatiguée, mais ton corps tourne à plein régime et ne te laisse pas te reposer. Ton corps dépense beaucoup d'énergie en continu. Ce n'est pas de la paresse : ralentir est un vrai besoin.",
  },
  {
    id: "b-f2", maladies: ["basedow"], theme: "fatigue", titre: "Un sommeil perturbé",
    texte: "L'insomnie et les réveils nocturnes sont fréquents. Aide-toi avec un coucher régulier, une chambre plutôt fraîche, pas de café ni de thé en fin de journée, et pas d'écran dans l'heure qui précède le coucher. Si le sommeil reste très mauvais, parles-en à ton médecin.",
  },
  {
    id: "b-f3", maladies: ["basedow"], theme: "fatigue", titre: "Le sport : oui, mais adapté",
    texte: "Tu peux continuer à bouger, mais le niveau doit suivre l'état de ta maladie. Quand Basedow est active et que les hormones sont très élevées, ton cœur et tes muscles sont déjà très sollicités. Sois prudente avec le HIIT, les séances très cardio, les charges lourdes, les entraînements très intenses et toute activité qui provoque des palpitations ou des malaises. En attendant, privilégie la marche tranquille, les étirements, le yoga doux. Une fois l'équilibre hormonal retrouvé et avec l'accord de ton médecin, tu pourras reprendre progressivement, pour retrouver de la force musculaire, protéger tes os, soutenir ton cœur, regagner de l'endurance et ton bien-être mental. Arrête-toi et consulte en cas de palpitations fortes, d'essoufflement inhabituel ou de douleur dans la poitrine.",
  },
  {
    id: "b-f4", maladies: ["basedow"], theme: "fatigue", titre: "Anxiété et irritabilité",
    texte: "L'excès d'hormones peut te rendre anxieuse, impatiente ou à fleur de peau. Quelques gestes aident : respirer lentement 3 minutes, marcher au calme, limiter les stimulants, et prévenir ton entourage que ce n'est pas contre eux. Ça s'améliore souvent à mesure que le traitement agit.",
    essaye: "Essaie la respiration 5 secondes en inspirant, 5 secondes en expirant, pendant 3 minutes.",
  },
  {
    id: "b-f5", maladies: ["basedow"], theme: "fatigue", titre: "Chaleur et sueurs",
    texte: "Beaucoup de personnes avec Basedow supportent mal la chaleur. Habille-toi en couches faciles à retirer, garde une chambre fraîche la nuit, évite les boissons très chaudes et les plats très épicés si ça te dérange. Pense à bien t'hydrater.",
  },
  {
    id: "b-o1", maladies: ["basedow"], theme: "organisation", titre: "Préparer ton rendez-vous Basedow",
    texte: "Note avant d'y aller : tes symptômes du moment (palpitations, sommeil, poids, chaleur, yeux), tes traitements, et tes questions. Par exemple : où en est mon taux d'hormones ? Combien de temps va durer mon traitement ? Que surveiller côté yeux ? Ton journal de bord t'aide à répondre précisément.",
    essaye: "Écris 3 questions à poser au prochain rendez-vous.",
  },
  {
    id: "b-o2", maladies: ["basedow"], theme: "organisation", titre: "Reconnaître une rechute",
    texte: "Si tes symptômes reviennent (cœur qui s'emballe, perte de poids, nervosité, chaleur, insomnie), n'attends pas ton prochain rendez-vous : contacte ton médecin. Une rechute se rattrape mieux quand elle est repérée tôt.",
  },
  {
    id: "b-g1", maladies: ["basedow"], theme: "gluten-lait", titre: "Basedow et maladie cœliaque",
    texte: "La maladie cœliaque (une réaction auto-immune au gluten) semble plus fréquente chez les personnes qui ont une maladie auto-immune de la thyroïde. Si tu as des troubles digestifs persistants, parles-en à ton médecin avant de supprimer le gluten : le dépistage doit se faire tant que tu en manges encore. En dehors de la maladie cœliaque, il n'est pas prouvé que supprimer le gluten soigne Basedow.",
  },
  {
    id: "b-g2", maladies: ["basedow"], theme: "gluten-lait", titre: "Les laitages, alliés de tes os",
    texte: "Si tu les digères bien, les laitages (yaourt, fromage, lait) sont une bonne source de calcium, utile pour tes os. Les fromages à pâte dure en apportent beaucoup sous un petit volume. Si tu ne les tolères pas, d'autres aliments prennent le relais : sardines avec leurs arêtes, tofu au sel de calcium, chou kale, chou chinois, brocoli, sésame, amandes, eaux minérales riches en calcium, boissons végétales enrichies. Les épinards et les blettes, eux, ne sont pas de bonnes sources : l'absorption de leur calcium est très faible.",
  },
  {
    id: "b-i1", maladies: ["basedow"], theme: "intestin", titre: "Transit accéléré : que faire ?",
    texte: "L'hyperthyroïdie peut accélérer le transit et provoquer des selles plus fréquentes ou molles. Bois assez d'eau, mange des repas réguliers et des fibres douces (légumes cuits, fruits mûrs, flocons d'avoine ou de riz). Si ça dure ou si tu perds beaucoup de poids, parles-en à ton médecin.",
  },
  {
    id: "b-m1", maladies: ["basedow"], theme: "micro", titre: "Ton traitement antithyroïdien : les signaux d'alerte",
    texte: "Les antithyroïdiens sont très utiles mais demandent de la vigilance. Contacte ton médecin sans attendre, le jour même, en cas de fièvre, de mal de gorge ou de signe d'infection : il fera une prise de sang en urgence et te dira s'il faut arrêter. Fais de même si ta peau ou tes yeux jaunissent, si tes urines sont foncées, tes selles décolorées, ou en cas d'éruption cutanée, de douleurs articulaires ou abdominales. Ne modifie jamais ta dose seule.",
  },
  {
    id: "b-m2", maladies: ["basedow"], theme: "micro", titre: "L'iode : éviter les excès",
    texte: "L'iode est indispensable à ta thyroïde, mais un apport excessif peut aggraver certaines hyperthyroïdies. Inutile de supprimer arbitrairement tous les aliments qui en contiennent : le but est d'éviter les excès et les produits non encadrés. À éviter sans avis médical : les compléments à base d'algues, le kelp, les produits concentrés en iode et les compléments présentés comme « boosters thyroïdiens ». Pour le sel et les aliments riches en iode (algues séchées, certains poissons et fruits de mer), demande à ton médecin ou à un diététicien ce qui te convient dans ta situation.",
  },
  {
    id: "b-m3", maladies: ["basedow", "hashimoto"], theme: "micro", titre: "Biotine et analyses : attention",
    texte: "La biotine (vitamine B8, présente dans beaucoup de compléments pour les cheveux et les ongles) peut fausser certains dosages hormonaux et donner des résultats trompeurs. Si tu en prends, dis-le à ton médecin et demande au laboratoire combien de temps avant la prise de sang il faut l'arrêter.",
  },
  {
    id: "b-an1", maladies: ["basedow"], theme: "analyses", titre: "Les analyses à connaître",
    texte: "Avec Basedow, ton médecin suit surtout la TSH (souvent basse quand la thyroïde est trop active), les hormones thyroïdiennes libres (T4 et T3) et les anticorps anti-récepteur de la TSH. Ce sont eux qui disent comment la maladie évolue et guident le traitement. C'est ton médecin qui décide des examens utiles pour toi.",
  },
  {
    id: "b-an2", maladies: ["basedow"], theme: "analyses", titre: "Ne modifie jamais ton traitement seule",
    texte: "Ne change pas la dose et n'arrête pas tes médicaments sans l'avis de ton médecin, même si tu te sens beaucoup mieux : un arrêt trop tôt peut provoquer une rechute. L'alimentation et le mode de vie accompagnent ton traitement, ils ne le remplacent pas.",
  },
  {
    id: "b-an3", maladies: ["basedow"], theme: "analyses", titre: "Grossesse, fertilité et Basedow",
    texte: "Une maladie de Basedow mal contrôlée peut avoir des conséquences sur la fertilité, la grossesse et le bébé. Une grossesse reste possible, mais elle se prépare avec ton endocrinologue et l'équipe qui suivra ta grossesse : viser un équilibre hormonal avant la conception, anticiper d'éventuels changements de traitement, surveiller les anticorps (TRAb), qui peuvent passer chez le bébé, et prévoir un suivi régulier. Certains antithyroïdiens demandent des précautions au début de la grossesse, et le médicament peut être changé selon la période : ne les arrête jamais seule. La maladie peut aussi évoluer après l'accouchement. Parles-en à ton médecin avant d'arrêter ta contraception. Après un traitement à l'iode radioactif, une grossesse est à différer d'au moins 6 mois.",
  },
  {
    id: "b-an4", maladies: ["basedow"], theme: "analyses", titre: "Examens avec produit iodé",
    texte: "Certains examens (scanner avec injection, par exemple) utilisent un produit de contraste iodé, qui peut déséquilibrer une thyroïde. Avant un examen de ce type, préviens le médecin et le radiologue que tu as Basedow, et demande l'avis de ton endocrinologue.",
  },
  {
    id: "b-p1", maladies: ["basedow"], theme: "pese", titre: "Caféine et stimulants : à éviter",
    texte: "Café, thé, maté, cola, boissons énergisantes, chocolat, et compléments à base de guarana : la caféine accélère encore le cœur et accentue la nervosité et l'insomnie. Passe aux versions décaféinées et déthéinées, aux tisanes (demande avis pour certaines plantes), et garde le chocolat pour de petites quantités.",
    essaye: "Pendant une semaine, remplace ton café ou ton thé de l'après-midi par une tisane.",
  },
  {
    id: "b-p2", maladies: ["basedow"], theme: "pese", titre: "L'alcool : à modérer",
    texte: "L'alcool peut accentuer les palpitations, perturber le sommeil et fatiguer le foie, qui est déjà sollicité par certains traitements. Si tu en consommes, fais-le rarement et en petite quantité.",
  },
  {
    id: "b-p3", maladies: ["basedow"], theme: "pese", titre: "Quand le moral pèse",
    texte: "Basedow peut jouer sur l'humeur : anxiété, irritabilité, tristesse. L'excès d'hormones y contribue, d'où l'intérêt d'en parler à ton médecin. Ça ne remplace pas l'aide d'un professionnel. Si tu as des idées noires, appelle le 3114 (numéro national de prévention du suicide, gratuit, 24 h sur 24).",
  },
  {
    id: "b-a5", maladies: ["basedow"], theme: "assiette", titre: "Basedow et prise de poids",
    texte: "Pendant l'hyperthyroïdie, le métabolisme est accéléré et on peut perdre beaucoup de poids. Quand le traitement fonctionne et que les hormones se normalisent, le métabolisme ralentit et le poids peut remonter, parfois nettement, surtout si l'appétit revient à la normale. Ce n'est pas un échec du traitement. Évite le régime restrictif, garde des repas réguliers, couvre tes besoins en protéines, surveille ton poids sans en faire une obsession, et réadapte tes portions à mesure que tes hormones s'équilibrent. Si la prise de poids est importante, fais le point avec un professionnel de santé.",
  },
  {
    id: "b-m4", maladies: ["basedow"], theme: "micro", titre: "Plantes et compléments : prudence",
    texte: "« Naturel » ne veut pas dire sans danger, ni compatible avec ton traitement. Sois particulièrement prudente avec l'ashwagandha, les produits « soutien de la thyroïde », les compléments riches en iode, les algues concentrées, les formules qui stimulent le métabolisme et les produits minceur thermogéniques. Demande toujours l'avis de ton médecin ou de ton pharmacien avant d'en prendre.",
  },
  {
    id: "b-an5", maladies: ["basedow"], theme: "analyses", titre: "Urgence : la crise thyrotoxique",
    texte: "C'est une complication rare mais potentiellement mortelle d'une hyperthyroïdie sévère. Signes possibles : forte fièvre, cœur extrêmement rapide, agitation intense ou confusion, vomissements ou diarrhée importants, déshydratation, troubles de la conscience. Si ces signes apparaissent, appelle immédiatement le 15 ou le 112. N'attends pas que tous les symptômes soient réunis.",
  },

  // ——— Cartes maladie cœliaque
  {
    id: "k-c1", maladies: ["coeliaque"], theme: "comprendre", titre: "Qu'est-ce que la maladie cœliaque ?",
    texte: "C'est une maladie auto-immune chronique de l'intestin grêle. Chez les personnes prédisposées génétiquement, le gluten (présent dans le blé, l'orge et le seigle) déclenche des anticorps qui abîment la paroi de l'intestin : les villosités, qui absorbent les nutriments, s'aplatissent. Elle touche environ 1 % de la population et peut apparaître à tout âge. En France, seule une petite partie des cas (10 à 20 %) est diagnostiquée.",
  },
  {
    id: "k-c2", maladies: ["coeliaque"], theme: "comprendre", titre: "Des symptômes très variés",
    texte: "Côté digestif : diarrhée, ballonnements, douleurs au ventre, parfois constipation, perte de poids. Côté non digestif : fatigue, anémie, aphtes à répétition, crampes, douleurs osseuses, fourmillements, troubles de la fertilité, éruption cutanée qui démange. Chez beaucoup d'adultes, il n'y a aucun symptôme digestif : la maladie peut passer longtemps inaperçue.",
  },
  {
    id: "k-c3", maladies: ["coeliaque"], theme: "comprendre", titre: "Ni une mode, ni une simple intolérance",
    texte: "La maladie cœliaque est une vraie maladie auto-immune : elle n'a rien à voir avec une préférence alimentaire. Elle est différente de la sensibilité au gluten non cœliaque et de l'allergie au blé. Même de toutes petites quantités de gluten peuvent abîmer ton intestin, même si tu ne ressens rien.",
  },
  {
    id: "k-c4", maladies: ["coeliaque"], theme: "comprendre", titre: "Le diagnostic : ne supprime pas le gluten avant",
    texte: "Le diagnostic repose d'abord sur une prise de sang (anticorps anti-transglutaminase), puis, chez l'adulte, en général sur des biopsies de l'intestin. Ces examens doivent être faits tant que tu manges du gluten : sinon, ils peuvent paraître normaux à tort. La HAS recommande de ne pas commencer un régime sans gluten sans confirmation par un spécialiste. Si tu penses être concernée, parles-en d'abord à ton médecin.",
  },
  {
    id: "k-c5", maladies: ["coeliaque"], theme: "comprendre", titre: "Une maladie qui s'associe à d'autres",
    texte: "La maladie cœliaque est plus fréquente chez les personnes qui ont un diabète de type 1 ou une maladie auto-immune de la thyroïde. Les parents proches (parents, frères et sœurs, enfants) sont aussi plus souvent concernés : un dépistage peut leur être proposé, même sans symptômes. Parles-en à ta famille et à ton médecin.",
  },
  {
    id: "k-c6", maladies: ["coeliaque"], theme: "comprendre", titre: "La peau aussi peut être touchée",
    texte: "Environ 7 % des personnes cœliaques ont une dermatite herpétiforme : une éruption qui démange beaucoup, avec de minuscules vésicules, souvent sur les coudes, les genoux ou les fesses. Elle est liée au gluten. Si tu as ce type d'éruption, parles-en à ton médecin ou à un dermatologue.",
  },
  {
    id: "k-c7", maladies: ["coeliaque"], theme: "comprendre", titre: "Le seul traitement : un régime sans gluten, à vie",
    texte: "Il n'existe pas de médicament : le traitement, c'est le régime sans gluten, strict et pour toute la vie. Les symptômes s'améliorent en quelques jours ou semaines, et la paroi de l'intestin se répare en général en un an environ. Un régime bien suivi réduit les risques de complications à long terme (carences, ostéoporose, lymphome de l'intestin).",
  },
  {
    id: "k-c8", maladies: ["coeliaque"], theme: "comprendre", titre: "Et si les symptômes persistent ?",
    texte: "La cause la plus fréquente est un gluten qui s'est glissé dans ton alimentation, sans que tu le saches (produit transformé, contamination en cuisine). Ton médecin peut le repérer avec un dosage des anticorps. Si tout est respecté et que les symptômes continuent, il y a des explications et des examens à voir avec ton gastro-entérologue : n'attends pas.",
  },
  {
    id: "k-a1", maladies: ["coeliaque"], theme: "assiette", titre: "Les aliments naturellement sans gluten",
    texte: "Viandes, poissons, œufs, légumes, fruits, légumineuses, pommes de terre, patate douce, riz, maïs, quinoa, millet, châtaigne, oléagineux et laitages nature sont naturellement sans gluten. Plus tu cuisines des aliments bruts, moins tu as de risques cachés.",
    essaye: "Compose ton assiette de ce soir avec uniquement des aliments bruts.",
  },
  {
    id: "k-a2", maladies: ["coeliaque"], theme: "assiette", titre: "Ce qu'il faut éviter",
    texte: "Le blé (et ses variétés : épeautre, kamut, blé dur), l'orge, le seigle et le triticale, ainsi que tous leurs dérivés : farine, semoule, boulgour, couscous, pâtes, pain, biscuits, malt. Lis toujours la liste des ingrédients : les céréales à gluten doivent y être indiquées.",
  },
  {
    id: "k-a3", maladies: ["coeliaque"], theme: "assiette", titre: "Le gluten caché",
    texte: "Il se glisse dans des produits où on ne l'attend pas : sauce soja, bouillons-cubes, soupes et sauces industrielles, certaines charcuteries, saucisses et viandes hachées, glaces, plats préparés. Vérifie l'étiquette à chaque achat : les recettes changent.",
  },
  {
    id: "k-a4", maladies: ["coeliaque"], theme: "assiette", titre: "« Sans gluten » et l'épi barré",
    texte: "La mention « sans gluten » signifie moins de 20 mg de gluten par kilo de produit fini. Le logo de l'épi barré garantit ce seuil, avec des analyses et des audits. Ce sont les repères les plus sûrs en magasin.",
  },
  {
    id: "k-a5", maladies: ["coeliaque"], theme: "assiette", titre: "L'avoine : seulement avec l'accord de ton médecin",
    texte: "L'avoine est tolérée par la plupart des personnes cœliaques, sous suivi médical. Mais elle est très souvent contaminée par du blé ou de l'orge pendant la culture ou la fabrication. Choisis uniquement de l'avoine étiquetée « sans gluten », et demande l'avis de ton médecin avant d'en introduire. Le sarrasin est lui aussi parfois contaminé à la récolte : prends-le étiqueté sans gluten.",
  },
  {
    id: "k-a6", maladies: ["coeliaque"], theme: "assiette", titre: "Les produits « sans gluten » du commerce",
    texte: "Les pains, biscuits et pâtes sans gluten rendent la vie plus facile, mais ils sont souvent plus transformés, plus chers et parfois moins riches en fibres que les aliments bruts. Garde-les pour le confort, et appuie ton quotidien sur les aliments naturellement sans gluten.",
  },
  {
    id: "k-a7", maladies: ["coeliaque"], theme: "assiette", titre: "Des farines et des féculents sans gluten",
    texte: "Pour cuisiner à la place de la farine de blé : farines de riz, de maïs, de millet, de quinoa, de pois chiche, de châtaigne, ou de sarrasin étiqueté sans gluten. Pour les féculents : riz, quinoa, millet, pommes de terre, patate douce, pâtes de riz, de maïs ou de légumineuses étiquetées sans gluten.",
  },
  {
    id: "k-n1", maladies: ["coeliaque"], theme: "nutriments", titre: "Les carences fréquentes",
    texte: "Quand l'intestin est abîmé, il absorbe moins bien certains nutriments. Les carences les plus fréquentes sont le fer, les folates, la vitamine B12, la vitamine D, le calcium et le zinc. Une prise de sang permet de les repérer. C'est ton médecin qui décide d'un éventuel complément : la cicatrisation de l'intestin suffit souvent à améliorer les choses.",
  },
  {
    id: "k-n2", maladies: ["coeliaque"], theme: "nutriments", titre: "Tes os : calcium et vitamine D",
    texte: "L'ostéoporose et la fragilité des os sont fréquentes dans la maladie cœliaque quand elle n'a pas été traitée. Veille à tes apports en calcium (laitages si tu les tolères, sardines avec leurs arêtes, tofu au sel de calcium, chou kale, brocoli, sésame, amandes, eaux minérales riches en calcium) et en vitamine D (poissons gras, œufs, un peu de soleil). Demande à ton médecin si un bilan osseux est utile pour toi.",
  },
  {
    id: "k-f1", maladies: ["coeliaque"], theme: "fatigue", titre: "La fatigue : d'où vient-elle ?",
    texte: "La fatigue de la maladie cœliaque vient souvent de l'anémie, des carences ou de l'inflammation de l'intestin. Elle s'améliore en général avec le régime. Si elle persiste, parles-en à ton médecin : un gluten caché ou une carence peut en être la cause.",
  },
  {
    id: "k-f2", maladies: ["coeliaque"], theme: "fatigue", titre: "La vigilance permanente fatigue aussi",
    texte: "Lire chaque étiquette, vérifier chaque repas, penser à tout : c'est une charge mentale réelle. Reconnais cet effort. Des gestes simples allègent : préparer à l'avance (batch cooking), avoir quelques recettes sûres que tu connais par cœur, garder des collations sans gluten sur toi.",
    essaye: "Prépare 3 repas sans gluten à l'avance cette semaine.",
  },
  {
    id: "k-f3", maladies: ["coeliaque"], theme: "fatigue", titre: "Restaurant, amis, famille",
    texte: "Manger dehors demande de l'organisation : prévenir à la réservation, expliquer que c'est une maladie et pas un choix, privilégier les plats simples (viande ou poisson grillé, légumes, riz) et demander comment ils sont préparés. Chez des proches, propose d'apporter un plat. Il existe des restaurants formés par l'association AFDIAG. Beaucoup de personnes cœliaques sortent moins qu'elles ne le voudraient : tu n'es pas seule.",
  },
  {
    id: "k-f4", maladies: ["coeliaque"], theme: "fatigue", titre: "La peur de l'erreur",
    texte: "Avoir peur de manger du gluten par accident est très courant, surtout au début. Cette inquiétude s'apaise avec les habitudes et l'expérience. Si elle devient envahissante, parles-en à ton médecin, à un diététicien ou à l'association AFDIAG, qui accompagne les personnes cœliaques.",
  },
  {
    id: "k-o1", maladies: ["coeliaque"], theme: "organisation", titre: "Éviter la contamination à la maison",
    texte: "Si tu partages ta cuisine avec des personnes qui mangent du gluten, quelques réflexes protègent ton intestin : ustensiles, planches, passoire et grille-pain à toi, ne jamais réutiliser une huile de friture ou une eau de cuisson de pâtes, pots de beurre et de pâte à tartiner séparés (ou utilisés avec un couteau propre), plan de travail nettoyé avant de cuisiner.",
  },
  {
    id: "k-o2", maladies: ["coeliaque"], theme: "organisation", titre: "Faire les courses sans stress",
    texte: "Lis la composition à chaque achat, même pour un produit habituel : les recettes changent. Privilégie les aliments bruts, qui n'ont pas besoin d'étiquette. Garde une liste de tes produits sûrs, et ne te fie pas à un « peut contenir des traces » sans y réfléchir : parles-en à ton médecin ou à ton diététicien si tu as un doute.",
  },
  {
    id: "k-o3", maladies: ["coeliaque"], theme: "organisation", titre: "Associations et remboursement",
    texte: "L'association AFDIAG accompagne les personnes cœliaques (information, groupes de soutien, formation des restaurateurs). Une prise en charge partielle des produits sans gluten (pains, pâtes, biscuits, farines) existe en France, sur justificatifs : renseigne-toi auprès de ton médecin et de ta caisse d'assurance maladie.",
  },
  {
    id: "k-o4", maladies: ["coeliaque"], theme: "organisation", titre: "Préparer ton suivi médical",
    texte: "Note avant ton rendez-vous : tes symptômes, ce que tu manges, les situations où tu as pu manger du gluten sans le vouloir, tes résultats d'analyses, et tes questions. Ton journal de bord t'aide à repérer ce qui pose problème.",
    essaye: "Écris tes 3 questions prioritaires avant le prochain rendez-vous.",
  },
  {
    id: "k-g1", maladies: ["coeliaque"], theme: "gluten-lait", titre: "Après le diagnostic : zéro gluten, pour toujours",
    texte: "Pour une personne cœliaque, il ne s'agit pas de « limiter » le gluten ni de le tester : il faut l'éviter complètement et durablement. Réintroduire du gluten abîme à nouveau l'intestin, même si tu te sens bien. Les écarts occasionnels ne sont pas anodins : en cas de gluten avalé par erreur, ne culpabilise pas, reprends simplement ton régime.",
  },
  {
    id: "k-g2", maladies: ["coeliaque"], theme: "gluten-lait", titre: "Les laitages : parfois mal tolérés au début",
    texte: "Quand la paroi de l'intestin est abîmée, elle fabrique moins bien l'enzyme qui digère le lactose : une intolérance au lactose peut apparaître et s'atténuer ensuite, quand l'intestin cicatrise. Les yaourts et les fromages à pâte dure sont souvent mieux supportés que le lait. Parles-en à ton médecin ou à un diététicien avant de supprimer les laitages, car ils sont utiles pour le calcium.",
  },
  {
    id: "k-g3", maladies: ["coeliaque"], theme: "gluten-lait", titre: "Cœliaque, sensibilité au gluten, allergie au blé",
    texte: "Trois situations différentes. La maladie cœliaque est auto-immune et abîme l'intestin. La sensibilité au gluten non cœliaque donne des symptômes sans lésion ni anticorps. L'allergie au blé est une réaction allergique, parfois grave. Seul ton médecin peut faire la différence : c'est pour ça qu'il ne faut pas supprimer le gluten avant les examens.",
  },
  {
    id: "k-i1", maladies: ["coeliaque"], theme: "intestin", titre: "Ton intestin se répare",
    texte: "Quand le gluten est supprimé, la paroi de l'intestin retrouve peu à peu son fonctionnement normal : en général en un an environ. Sois patiente avec toi-même : l'énergie, la digestion et les analyses s'améliorent progressivement.",
  },
  {
    id: "k-i2", maladies: ["coeliaque"], theme: "intestin", titre: "Des fibres, sans gluten",
    texte: "Tes bactéries intestinales se nourrissent de fibres. Sans gluten, tu en trouves dans les légumes, les fruits, les légumineuses, les graines, le quinoa, le riz complet, le millet et le sarrasin étiqueté sans gluten. Augmente les fibres doucement : trop vite, elles peuvent causer des ballonnements.",
  },
  {
    id: "k-i3", maladies: ["coeliaque"], theme: "intestin", titre: "Les aliments fermentés",
    texte: "Yaourt nature, kéfir, choucroute crue, kimchi : ils apportent des ferments vivants. Commence par de petites quantités. Pour le miso et la sauce soja, vérifie toujours qu'ils sont étiquetés sans gluten : ils contiennent souvent de l'orge ou du blé.",
  },
  {
    id: "k-m1", maladies: ["coeliaque"], theme: "micro", titre: "Compléments et médicaments : vérifie le gluten",
    texte: "Certains médicaments et compléments contiennent des excipients à base de blé (amidon, par exemple). Demande à ton pharmacien de vérifier ceux que tu prends. Ne commence aucun complément (fer, vitamine D, B12, folates, zinc…) sans avis médical : il faut d'abord savoir ce qui te manque vraiment.",
  },
  {
    id: "k-m2", maladies: ["coeliaque"], theme: "micro", titre: "Magnésium et zinc, sans gluten",
    texte: "Le magnésium se trouve dans les graines de courge, les amandes, les légumineuses, les légumes verts et le chocolat noir. Le zinc dans les graines de courge, les légumineuses, les œufs, la viande et les fruits de mer. Une carence en zinc est fréquente quand la maladie n'est pas traitée.",
  },
  {
    id: "k-an1", maladies: ["coeliaque"], theme: "analyses", titre: "Les analyses de suivi",
    texte: "Ton médecin ou ton gastro-entérologue peut doser régulièrement les anticorps anti-transglutaminase : c'est un bon moyen de vérifier que ton régime est bien respecté. Il peut aussi contrôler d'éventuelles carences (fer, ferritine, folates, vitamine B12, vitamine D, calcium). C'est lui qui décide des examens utiles pour toi.",
  },
  {
    id: "k-an2", maladies: ["coeliaque"], theme: "analyses", titre: "Les complications : les connaître pour les éviter",
    texte: "Quand la maladie n'est pas traitée, elle peut causer une anémie, une ostéoporose, des problèmes de fertilité et, rarement, des complications digestives graves (dont un lymphome de l'intestin). Le meilleur moyen de les prévenir est de suivre ton régime strictement. Consulte rapidement en cas de perte de poids inexpliquée, de diarrhée persistante, de douleurs fortes ou de sang dans les selles.",
  },
  {
    id: "k-an3", maladies: ["coeliaque"], theme: "analyses", titre: "Grossesse et fertilité",
    texte: "Une maladie cœliaque non traitée peut être associée à des difficultés pour tomber enceinte ou à des fausses couches. Le régime sans gluten améliore ces risques. Si tu as un projet de grossesse, parles-en à ton médecin pour faire le point sur ton suivi et sur d'éventuelles carences.",
  },
  {
    id: "k-an4", maladies: ["coeliaque"], theme: "analyses", titre: "Dépister ta famille",
    texte: "La maladie cœliaque est héréditaire. Si tu es diagnostiquée, tes parents, tes frères et sœurs et tes enfants peuvent se faire dépister par une simple prise de sang, même sans symptômes. Il ne faut surtout pas qu'ils suppriment le gluten avant le test.",
  },
  {
    id: "k-p1", maladies: ["coeliaque"], theme: "pese", titre: "Les boissons et l'alcool",
    texte: "La bière classique contient du gluten (orge, blé) : il existe des bières sans gluten. Le vin et le cidre sont naturellement sans gluten. Pour les autres alcools, les mélanges, les cocktails et les boissons aromatisées, vérifie l'étiquette. Comme pour tout le monde, l'alcool est à modérer.",
  },
  {
    id: "k-p2", maladies: ["coeliaque"], theme: "pese", titre: "Quand le moral pèse",
    texte: "Vivre avec un régime strict, la peur des accidents, la fatigue et parfois le sentiment d'être à part peuvent peser sur le moral. La dépression est plus fréquente chez les personnes cœliaques, d'où l'importance d'en parler à ton médecin. Si tu as des idées noires, appelle le 3114 (numéro national de prévention du suicide, gratuit, 24 h sur 24).",
  },

  {
    id: "s-c1", maladies: ["sopk"], theme: "comprendre", titre: "Qu'est-ce que le SOPK ?",
    texte: "Le SOPK (syndrome des ovaires polykystiques) est un trouble hormonal et métabolique très fréquent : environ 1 femme sur 10 en âge d'avoir des enfants. Les ovaires fabriquent un peu trop d'androgènes (des hormones que toutes les femmes ont, en petite quantité) et l'ovulation devient irrégulière ou absente. Le mot « polykystique » est trompeur : ce que l'on voit à l'échographie, ce sont de petits follicules immatures, pas de vrais kystes. Un nouveau nom a d'ailleurs été annoncé en mai 2026 : « syndrome ovarien métabolique polyendocrinien » (SOMP ou SMOP). Les deux noms vont coexister quelques années.",
  },
  {
    id: "s-c2", maladies: ["sopk"], theme: "comprendre", titre: "Un trouble hormonal… et métabolique",
    texte: "Chez beaucoup de femmes avec un SOPK, le corps répond moins bien à l'insuline, l'hormone qui fait entrer le sucre dans les cellules : c'est l'insulino-résistance. Le pancréas en fabrique alors davantage, et un excès d'insuline pousse les ovaires à produire encore plus d'androgènes. Cela peut aussi favoriser la prise de poids autour du ventre et la fatigue. L'insulino-résistance existe aussi chez des femmes minces : elle ne dépend pas seulement du poids.",
  },
  {
    id: "s-c3", maladies: ["sopk"], theme: "comprendre", titre: "Les signes : ils varient beaucoup",
    texte: "Les plus fréquents : des règles irrégulières, rares ou absentes ; des poils plus nombreux ou plus épais (menton, ventre, haut des cuisses) ; de l'acné ; une chute de cheveux sur le dessus de la tête ; une prise de poids au niveau du ventre ; de la fatigue ; des variations d'humeur ; des difficultés à tomber enceinte. Parfois des zones de peau plus foncées dans les plis (cou, aisselles). Aucune femme n'a tous ces signes : certaines n'en ont que deux ou trois.",
    essaye: "Repère les 2 ou 3 signes qui te gênent le plus : ce sont ceux à suivre dans ton journal.",
  },
  {
    id: "s-c4", maladies: ["sopk"], theme: "comprendre", titre: "Comment on pose le diagnostic",
    texte: "Il n'y a pas un seul examen : le diagnostic se fait en général quand deux critères sur trois sont présents : des cycles irréguliers (ou pas d'ovulation) ; un excès d'androgènes (signes visibles comme poils ou acné, ou prise de sang) ; des ovaires d'aspect particulier à l'échographie, ou un taux élevé d'AMH. Le médecin doit aussi écarter d'autres causes qui ressemblent au SOPK, comme un trouble de la thyroïde. Avoir des ovaires « polykystiques » à l'échographie ne suffit pas, et on peut avoir un SOPK sans. Chez l'adolescente, le diagnostic est plus prudent, car les règles sont souvent irrégulières les premières années.",
  },
  {
    id: "s-c5", maladies: ["sopk"], theme: "comprendre", titre: "Chacune vit le SOPK à sa façon",
    texte: "Pour l'une, ce sera surtout l'absence de règles ; pour une autre, l'acné et les poils ; pour une autre encore, la fatigue et l'insulino-résistance. L'intensité varie d'une personne à l'autre et peut évoluer au fil des années. Ton SOPK n'est pas celui d'une amie ni celui d'un forum : compare-toi à toi-même, d'un mois à l'autre.",
  },
  {
    id: "s-c6", maladies: ["sopk"], theme: "comprendre", titre: "Ce n'est pas ta faute",
    texte: "Le SOPK n'est pas causé par un mauvais mode de vie ni par un manque de volonté. Il s'explique en grande partie par des facteurs hormonaux et génétiques. L'insulino-résistance rend la prise de poids plus facile et la perte de poids plus lente : ce n'est pas un manque d'efforts. Beaucoup de femmes subissent des remarques sur leur poids ou leur apparence. Tu as le droit d'être soignée avec respect, sans jugement.",
  },
  {
    id: "s-c7", maladies: ["sopk"], theme: "comprendre", titre: "Les traitements, en bref",
    texte: "Il n'existe pas de traitement qui « guérit » le SOPK : on traite ce qui te gêne et on protège ta santé à long terme. Selon ton cas, le médecin peut proposer : une pilule contraceptive combinée (pour régulariser les saignements, l'acné et les poils), un anti-androgène (toujours avec une contraception efficace), la metformine (qui agit sur l'insuline), ou une stimulation de l'ovulation si tu as un projet de bébé. L'hygiène de vie (alimentation, mouvement, sommeil) est un pilier, quel que soit le traitement. Les choix se font avec ton médecin, selon ta situation et ce qui compte pour toi.",
    essaye: "Note dans ton journal ce que tu aimerais améliorer en premier : c'est ce dont tu parleras à ton médecin.",
  },
  {
    id: "s-a1", maladies: ["sopk"], theme: "assiette", titre: "Pas de régime miracle",
    texte: "Les recommandations internationales (2023) sont claires : aucun type de régime n'est meilleur qu'un autre pour le SOPK. Ce qui compte, c'est une alimentation équilibrée, variée, que tu peux tenir dans la durée et qui te ressemble. Les régimes très restrictifs ou déséquilibrés sont déconseillés. L'idée n'est pas de te priver, mais de t'appuyer sur des repères simples.",
  },
  {
    id: "s-a2", maladies: ["sopk"], theme: "assiette", titre: "Fibres et aliments à index glycémique bas",
    texte: "Légumineuses, céréales complètes (avoine, quinoa, riz complet, pain complet), légumes, fruits entiers : ces aliments font monter la glycémie plus doucement. C'est utile quand le corps répond moins bien à l'insuline. Remplace petit à petit une partie des féculents raffinés (pain blanc, pâtes blanches, biscuits) par leurs versions complètes, sans tout changer d'un coup.",
    essaye: "Cette semaine, change un seul aliment raffiné par sa version complète.",
  },
  {
    id: "s-a3", maladies: ["sopk"], theme: "assiette", titre: "Les bonnes graisses",
    texte: "Huile d'olive ou de colza, noix, amandes, avocat, poissons gras (sardines, maquereau, saumon) : ces graisses soutiennent ta santé cardiovasculaire, qui compte avec le SOPK. À limiter sans les bannir : charcuteries, viennoiseries, fritures et excès de beurre ou de crème. C'est l'esprit de l'alimentation de type méditerranéen.",
  },
  {
    id: "s-a4", maladies: ["sopk"], theme: "assiette", titre: "Des protéines à chaque repas",
    texte: "Œufs, poisson, volaille, viande, tofu, légumineuses, yaourt nature : les protéines aident à te sentir rassasiée plus longtemps et à stabiliser l'énergie. Une portion à chaque repas, y compris au petit-déjeuner, suffit. Si tu ne manges pas de viande, combine légumineuses et céréales complètes.",
  },
  {
    id: "s-a5", maladies: ["sopk"], theme: "assiette", titre: "Des repas réguliers",
    texte: "Sauter des repas puis avoir une grosse fringale le soir est un piège fréquent : la glycémie fait des montagnes russes, et l'envie de sucre devient difficile à gérer. Vise des repas réguliers, avec un petit-déjeuner et un déjeuner bien constitués, et une collation si tu as faim entre les repas. Il n'y a pas d'heure parfaite : trouve un rythme qui fonctionne pour ta vie.",
  },
  {
    id: "s-a6", maladies: ["sopk"], theme: "assiette", titre: "Les fruits ne sont pas tes ennemis",
    texte: "On entend souvent qu'il faut éviter les fruits avec le SOPK : c'est faux. Un fruit entier apporte des fibres, des vitamines et de l'eau, et fait monter la glycémie bien plus doucement qu'un jus ou une confiture. Mieux vaut le fruit entier que le jus. Accompagne-le d'une poignée d'oléagineux ou d'un yaourt nature pour plus de satiété.",
  },
  {
    id: "s-a7", maladies: ["sopk"], theme: "assiette", titre: "Sans compter les calories",
    texte: "Compter chaque calorie, jeûner ou peser tous tes aliments n'est ni nécessaire ni recommandé : cela entretient souvent le stress, les fringales et la culpabilité. Appuie-toi plutôt sur des repères simples : des légumes à chaque repas, une source de protéines, des féculents complets, de bonnes graisses, et l'écoute de ta faim et de ta satiété.",
  },
  {
    id: "s-n1", maladies: ["sopk"], theme: "nutriments", titre: "Ne laisse pas les glucides seuls",
    texte: "Un féculent ou un sucre mangé seul fait monter la glycémie plus vite. Associé à des fibres, à des protéines ou à de bonnes graisses, il passe plus doucement. Par exemple : des tartines complètes avec un œuf plutôt que seules ; un riz avec des légumes et du poisson ; des fruits avec des amandes.",
    essaye: "À ton prochain goûter, ajoute une protéine ou des oléagineux à ton fruit ou ton gâteau.",
  },
  {
    id: "s-n2", maladies: ["sopk"], theme: "nutriments", titre: "Vitamine D + bonnes graisses",
    texte: "La vitamine D se dissout dans les graisses : elle est mieux absorbée quand elle est prise au cours d'un repas qui en contient. C'est valable pour les aliments (poissons gras, œufs) et pour un éventuel complément prescrit par ton médecin : prends-le pendant un repas, pas à jeun.",
  },
  {
    id: "s-n3", maladies: ["sopk"], theme: "nutriments", titre: "Le fruit, mieux accompagné",
    texte: "Pomme et amandes, poire et yaourt nature, fruits rouges et noix : l'association d'un fruit avec des protéines ou de bonnes graisses ralentit encore l'absorption des sucres et tient plus longtemps l'appétit. Une collation simple, sans préparation.",
  },
  {
    id: "s-f1", maladies: ["sopk"], theme: "fatigue", titre: "Une fatigue qui a des causes",
    texte: "Avec le SOPK, la fatigue peut venir de plusieurs côtés : l'insulino-résistance, un sommeil de mauvaise qualité, une carence en fer ou en vitamine D, un trouble de la thyroïde, ou le moral. L'apnée du sommeil (pauses de la respiration pendant la nuit) est aussi plus fréquente avec le SOPK. Si tu ronfles beaucoup, que tu te réveilles fatiguée ou avec des maux de tête, parles-en à ton médecin : cela se traite.",
    essaye: "Note ta fatigue du matin et celle de 14 h pendant une semaine, et montre-les à ton médecin.",
  },
  {
    id: "s-f2", maladies: ["sopk"], theme: "fatigue", titre: "Moral, anxiété, dépression : ce n'est pas rien",
    texte: "L'anxiété et la dépression sont plus fréquentes chez les femmes avec un SOPK. Ce n'est pas une faiblesse : les hormones, la fatigue, le regard porté sur le corps et les difficultés du parcours de soins pèsent réellement. Les recommandations conseillent d'ailleurs que le médecin y soit attentif. Un accompagnement psychologique peut vraiment aider. Si tu as des idées noires, appelle le 3114 (gratuit, 24 h sur 24).",
  },
  {
    id: "s-f3", maladies: ["sopk"], theme: "fatigue", titre: "Poils, acné, cheveux : ça pèse, et ça se traite",
    texte: "Les changements de peau, de poils et de cheveux touchent l'image de soi, et c'est normal de les vivre difficilement. Il existe des solutions : traitements médicaux (comme la pilule ou les anti-androgènes), soins dermatologiques, épilation durable. Ils demandent du temps : les effets sur les poils se voient en général après plusieurs mois. N'hésite pas à en parler à ton médecin ou à un dermatologue : vouloir t'en occuper est légitime.",
  },
  {
    id: "s-f4", maladies: ["sopk"], theme: "fatigue", titre: "Bouger : un vrai médicament pour le SOPK",
    texte: "L'activité physique améliore la façon dont ton corps utilise l'insuline, même sans perte de poids. Aucun sport n'est meilleur qu'un autre. Les recommandations visent au moins 150 minutes par semaine d'activité modérée (marche rapide, vélo, natation, danse), plus du renforcement musculaire deux fois par semaine. Tu peux le fractionner en séances de 10 minutes. Commence plus bas si tu es sédentaire : chaque minute compte.",
    essaye: "Marche 10 minutes après un repas aujourd'hui.",
  },
  {
    id: "s-f5", maladies: ["sopk"], theme: "fatigue", titre: "Fringales, perte de contrôle : tu n'es pas seule",
    texte: "Les troubles du comportement alimentaire (crises de boulimie, restriction, culpabilité après avoir mangé) sont plus fréquents avec le SOPK, quel que soit le poids. Ils ne sont ni un manque de volonté ni une faute. Si tu te reconnais là-dedans, parles-en à ton médecin ou à un psychologue avant de te lancer dans un régime : un accompagnement adapté existe.",
  },
  {
    id: "s-o1", maladies: ["sopk"], theme: "organisation", titre: "Suivre ton cycle dans ton journal",
    texte: "Note la date de début de tes règles, leur durée et leur abondance, ainsi que ce que tu ressens. Avec un cycle irrégulier, ces repères sont précieux pour ton médecin : ils l'aident à comprendre ce qui se passe et à suivre l'effet d'un traitement. Un cycle plus long que 35 jours ou des règles absentes plusieurs mois méritent d'être signalés.",
    essaye: "Ajoute dans ton journal le premier jour de tes prochaines règles.",
  },
  {
    id: "s-o2", maladies: ["sopk"], theme: "organisation", titre: "Faire du mouvement une habitude",
    texte: "Le plus dur est de s'y tenir. Accroche l'activité à un moment déjà là : une marche après le déjeuner, quelques étirements en rentrant, un trajet à pied ou à vélo. Marcher 10 à 15 minutes après un repas aide à mieux gérer la glycémie. Mieux vaut peu et souvent qu'une grosse séance qu'on abandonne au bout d'une semaine.",
  },
  {
    id: "s-o3", maladies: ["sopk"], theme: "organisation", titre: "Un seul changement à la fois",
    texte: "Changer toute son alimentation, son sport et son sommeil d'un coup est le meilleur moyen de tout abandonner. Choisis un seul petit objectif précis (par exemple : un légume à chaque repas), tiens-le deux ou trois semaines, puis ajoute le suivant. Suivre tes progrès dans ton journal t'aide à voir que ça avance, même doucement.",
  },
  {
    id: "s-o4", maladies: ["sopk"], theme: "organisation", titre: "Anticiper la fringale de 16 h",
    texte: "Plutôt que de lutter contre l'envie de sucre en fin d'après-midi, prépare une collation qui tient : yaourt nature et noix, pomme et amandes, houmous et bâtonnets de légumes, un œuf dur, du fromage et du pain complet. Si ton corps réclame de l'énergie, donne-lui de quoi tenir : ce n'est pas un échec.",
  },
  {
    id: "s-g1", maladies: ["sopk"], theme: "gluten-lait", titre: "Gluten : pas de suppression à l'aveugle",
    texte: "À ce jour, aucune recommandation internationale ne demande de supprimer le gluten en cas de SOPK. Si tu soupçonnes que le gluten te gêne, ne le supprime pas avant d'avoir fait tester une éventuelle maladie cœliaque : si tu l'arrêtes avant, les analyses peuvent devenir faussées. Si tu choisis de le tester, appuie-toi sur des aliments naturellement sans gluten (légumes, fruits, légumineuses, riz complet, quinoa, sarrasin) plutôt que sur des produits industriels « sans gluten », souvent plus sucrés et plus raffinés.",
  },
  {
    id: "s-g2", maladies: ["sopk"], theme: "gluten-lait", titre: "Produits laitiers : pas d'interdit général",
    texte: "On lit parfois qu'il faut supprimer le lait en cas de SOPK. Les recommandations internationales ne demandent pas de supprimer les produits laitiers. Certaines personnes remarquent que le lait aggrave leur acné ou leur digestion : si c'est ton cas, observe-le dans ton journal. Côté digestion, les yaourts et les fromages affinés (parmesan, comté, emmental) contiennent très peu de lactose. La mozzarella, de vache ou de bufflonne, en contient aussi très peu. Attention : le lait de bufflonne lui-même n'est pas sans lactose (il en contient autant, voire un peu plus que le lait de vache) ; c'est la fabrication du fromage qui élimine presque tout le lactose. Si tu enlèves les laitages, il faut garder des apports en calcium (environ 950 mg par jour pour un adulte). Bonnes sources : sardines en conserve avec leurs arêtes, tofu préparé au sel de calcium, chou kale, chou chinois, brocoli, amandes, sésame, figues séchées, légumineuses, eaux minérales riches en calcium (plus de 300 mg par litre), boissons végétales enrichies en calcium. Les épinards et les blettes en contiennent, mais ton corps l'absorbe mal.",
  },
  {
    id: "s-g3", maladies: ["sopk"], theme: "gluten-lait", titre: "Tester un aliment avec méthode",
    texte: "Si tu veux vérifier l'effet d'un aliment sur ton énergie, ta peau ou ta digestion : change une seule chose à la fois, pendant 2 à 4 semaines, note tes sensations dans ton journal, puis réintroduis-le. Évite de le faire si tu as déjà une relation compliquée avec l'alimentation. Dans tous les cas, mieux vaut te faire accompagner par un diététicien pour ne pas te retrouver avec une assiette appauvrie.",
  },
  {
    id: "s-i1", maladies: ["sopk"], theme: "intestin", titre: "Intestin et hormones : une piste à l'étude",
    texte: "Des études ont observé que les bactéries de l'intestin (le microbiote) seraient un peu différentes chez les femmes avec un SOPK. Les chercheurs explorent le rôle possible de l'intestin dans l'inflammation et l'insulino-résistance. C'est encore un sujet de recherche : on ne sait pas encore quoi en faire de façon précise. Ce qui aide dans tous les cas : une alimentation variée, riche en fibres et peu transformée.",
  },
  {
    id: "s-i2", maladies: ["sopk"], theme: "intestin", titre: "Les fibres : monte doucement",
    texte: "Les fibres aident ta glycémie, ta digestion et tes bactéries intestinales. On vise environ 25 à 30 g par jour : légumes, fruits entiers, légumineuses, céréales complètes, graines de lin ou de chia, noix. Augmente progressivement sur plusieurs semaines et bois assez d'eau, sinon tu risques ballonnements et inconfort.",
  },
  {
    id: "s-m1", maladies: ["sopk"], theme: "micro", titre: "La vitamine D",
    texte: "Un taux bas de vitamine D est fréquent chez les femmes avec un SOPK. Corriger une carence est utile pour tes os et ta forme, même si on ne sait pas encore si cela améliore le SOPK lui-même. Elle se trouve dans les poissons gras et les œufs, et se fabrique avec le soleil. Seule une prise de sang dit si tu en manques : parles-en à ton médecin plutôt que de te supplémenter seule.",
  },
  {
    id: "s-m2", maladies: ["sopk"], theme: "micro", titre: "L'inositol : ce que disent les recommandations",
    texte: "L'inositol est un complément très cité pour le SOPK. Selon les recommandations internationales de 2023, il peut être envisagé si tu le souhaites, avec peu de risques et un possible effet sur certains paramètres métaboliques. Mais les bénéfices sur l'ovulation, les poils ou le poids sont limités, et aucune forme ni dose précise ne peut être recommandée faute de preuves solides. Pour les poils et le ventre, la metformine est préférée. Parles-en à ton médecin avant de commencer.",
  },
  {
    id: "s-m3", maladies: ["sopk"], theme: "micro", titre: "Le magnésium",
    texte: "Ton corps en a besoin pour utiliser l'énergie et gérer le stress. On le trouve dans les amandes, les graines de courge, les légumineuses, les légumes verts, les céréales complètes et le chocolat noir. Mieux vaut le chercher d'abord dans l'assiette. Si tu envisages un complément, demande l'avis de ton médecin ou de ton pharmacien.",
  },
  {
    id: "s-m4", maladies: ["sopk"], theme: "micro", titre: "Les folates si tu as un projet de bébé",
    texte: "Si tu envisages une grossesse, la vitamine B9 (acide folique) est recommandée avant la conception et au début de la grossesse pour réduire le risque d'anomalies du tube neural. La dose peut être adaptée à ta situation (elle est plus élevée en cas de surpoids important). Parles-en à ton médecin dès que tu y penses : ne l'attends pas pour le test de grossesse.",
  },
  {
    id: "s-m5", maladies: ["sopk"], theme: "micro", titre: "Compléments « spécial SOPK » : prudence",
    texte: "Boîtes de « cure SOPK », mélanges de plantes, gélules de cannelle ou de berbérine : le marché en regorge et les promesses sont souvent plus fortes que les preuves. Certains produits peuvent ne pas convenir en cas de grossesse, de projet de bébé ou de traitement en cours. Montre toujours la composition à ton médecin ou à ton pharmacien avant d'en prendre.",
  },
  {
    id: "s-an1", maladies: ["sopk"], theme: "analyses", titre: "Le bilan du diagnostic",
    texte: "Il comprend en général une prise de sang (hormones comme la testostérone, la FSH, la LH, la prolactine, la thyroïde, parfois d'autres), une échographie pelvienne et/ou un dosage de l'AMH. La pilule peut modifier certains résultats : demande à ton médecin quand faire le bilan, et ne l'arrête jamais de toi-même pour le passer.",
  },
  {
    id: "s-an2", maladies: ["sopk"], theme: "analyses", titre: "Le suivi pour ta santé à long terme",
    texte: "Avec le SOPK, le risque de diabète de type 2, de cholestérol élevé ou de tension élevée est plus important, d'où l'intérêt d'un suivi régulier : glycémie, bilan lipidique, tension et tour de taille, tous les 1 à 3 ans selon tes facteurs de risque. Le but n'est pas de t'inquiéter : ces risques se préviennent, notamment avec l'alimentation et l'activité physique.",
    essaye: "Note la date de ton dernier bilan sanguin et pose la question à ton prochain rendez-vous.",
  },
  {
    id: "s-an3", maladies: ["sopk"], theme: "analyses", titre: "Des règles très espacées ou absentes",
    texte: "Quand tu ovules rarement, la muqueuse de l'utérus peut s'épaissir sans être éliminée par des règles régulières. Avec le temps, cela augmente un peu le risque d'anomalies de cette muqueuse. Le risque reste faible, mais c'est pour cela que le médecin propose souvent de provoquer des saignements réguliers (pilule ou progestatif) quand les règles se font très rares. Parles-en si tu as moins de 4 règles par an ou des saignements inhabituels.",
  },
  {
    id: "s-an4", maladies: ["sopk"], theme: "analyses", titre: "Un projet de bébé",
    texte: "Le SOPK est une cause fréquente de difficultés à ovuler, mais beaucoup de femmes avec un SOPK ont des enfants, certaines spontanément, d'autres avec un petit coup de pouce médical (stimulation de l'ovulation). Si tu y penses, parles-en tôt à ton médecin : il fera le point, te parlera de la vitamine B9 et du suivi de grossesse (un peu plus de risque de diabète gestationnel et de tension). Aucune promesse n'est possible pour personne, mais il y a de vraies solutions.",
  },
  {
    id: "s-an5", maladies: ["sopk"], theme: "analyses", titre: "La pilule et le SOPK",
    texte: "La pilule ne guérit pas le SOPK : elle traite les signes (règles, acné, poils) tant que tu la prends. Quand tu l'arrêtes, ton cycle d'origine revient, souvent irrégulier : cela ne veut pas dire que ça a empiré. Si tu veux un bébé, ou si tu ne la supportes pas, parles-en à ton médecin pour envisager d'autres options.",
  },
  {
    id: "s-an6", maladies: ["sopk"], theme: "analyses", titre: "Ne change jamais ton traitement seule",
    texte: "Pilule, anti-androgène, metformine : n'arrête ni ne modifie jamais un traitement sans l'avis de ton médecin. Les anti-androgènes (comme la spironolactone) imposent une contraception efficace, car ils sont dangereux pour un bébé. La metformine donne parfois des troubles digestifs au début : on la prend pendant les repas et on augmente progressivement. Si un effet te gêne, dis-le : il existe presque toujours une alternative.",
  },
  {
    id: "s-p1", maladies: ["sopk"], theme: "pese", titre: "Le poids : sans culpabilité",
    texte: "Si tu es en surpoids, perdre 5 à 10 % de ton poids peut améliorer tes cycles, l'insuline et le moral. Mais si ton poids est dans la norme, perdre du poids n'apporte pas de bénéfice. Dans tous les cas, de bonnes habitudes (alimentation, mouvement, sommeil) font du bien même si la balance ne bouge pas. L'objectif n'est pas un chiffre, mais ta santé et ton énergie. Un accompagnement bienveillant, sans jugement, existe : tu y as droit.",
  },
  {
    id: "s-p2", maladies: ["sopk"], theme: "pese", titre: "Régimes stricts, jeûnes, détox : à éviter",
    texte: "Les restrictions sévères, les jeûnes, les cures détox et les régimes « miracle » donnent souvent un effet yoyo, des fringales et de la fatigue, et peuvent favoriser les troubles du comportement alimentaire. Ils ne sont pas recommandés avec le SOPK. Mieux vaut un changement doux et durable.",
  },
  {
    id: "s-p3", maladies: ["sopk"], theme: "pese", titre: "Boissons sucrées et jus",
    texte: "Sodas, sirops, jus de fruits, boissons énergisantes : le sucre arrive vite dans le sang, sans fibres pour le ralentir. Ce sont des pics de glycémie faciles à éviter. Privilégie l'eau, l'eau pétillante, les tisanes, le thé ou le café peu sucrés. Si tu bois un jus, prends-le au repas et en petite quantité.",
  },
  {
    id: "s-p4", maladies: ["sopk"], theme: "pese", titre: "Le tabac",
    texte: "Le tabac augmente les risques cardiovasculaires, déjà un peu plus élevés avec le SOPK, et il est déconseillé avec la pilule combinée, surtout avec l'âge. Arrêter est l'un des meilleurs gestes pour ta santé, et tu n'as pas à le faire seule : Tabac info service (3989) et ton médecin peuvent t'aider.",
  },
  {
    id: "s-p5", maladies: ["sopk"], theme: "pese", titre: "Perturbateurs endocriniens : réduire sans paniquer",
    texte: "Certaines substances présentes dans l'environnement (bisphénol A, phtalates) perturbent les hormones. Des études les associent au SOPK, mais les preuves restent limitées : inutile d'avoir peur, quelques gestes suffisent. Évite de chauffer des plats dans du plastique, préfère le verre ou l'inox, cuisine des produits simples, et choisis des cosmétiques avec des listes d'ingrédients courtes.",
  },
];
