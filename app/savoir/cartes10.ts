import type { Carte } from "./donnees";

// Psoriasis et rhumatisme psoriasique (décembre 2026). Sources : sante.fr (psoriasis, rhumatisme psoriasique),
// Ford 2018 doi 10.1001/jamadermatol.2018.1412, Phan 2018 doi 10.1001/jamadermatol.2018.2127,
// Jensen 2013 doi 10.1001/jamadermatol.2013.722, Klingberg 2019 doi 10.1186/s13075-019-1810-5,
// Gwinnutt 2023 (EULAR) doi 10.1136/annrheumdis-2021-222020, Alinaghi 2019 doi 10.1016/j.jaad.2018.06.027,
// Brenaut 2013 doi 10.1111/jdv.12164, Armstrong 2014 doi 10.1111/bjd.12670,
// Acharya 2020 doi 10.1016/j.jaad.2019.11.039, Elmets 2019 doi 10.1016/j.jaad.2018.11.058.
const PSO = "psoriasis";
const RP = "rhumatisme-psoriasique";

export const cartes10: Carte[] = [
  // Psoriasis
  {
    id: "ps-c1",
    maladies: [PSO],
    theme: "comprendre",
    titre: "Qu'est-ce que le psoriasis ?",
    texte: "C'est une maladie inflammatoire chronique de la peau. Ton système immunitaire s'emballe et accélère le renouvellement de ta peau : il se forme des plaques rouges et épaisses, couvertes de petites peaux blanches (les squames), souvent sur les coudes, les genoux, le cuir chevelu ou le bas du dos. En France, 2 à 3 millions de personnes vivent avec un psoriasis. Il commence souvent à l'adolescence ou chez le jeune adulte.",
  },
  {
    id: "ps-c2",
    maladies: [PSO],
    theme: "comprendre",
    titre: "Il n'est pas contagieux",
    texte: "On ne l'attrape pas et on ne le transmet pas, ni par le toucher ni à la piscine. Il vient d'une prédisposition, souvent familiale (environ une personne sur trois a un proche touché), à laquelle s'ajoutent des facteurs qui le réveillent.",
    essaye: "Si on te pose la question, une phrase suffit : « Ce n'est pas contagieux, c'est mon système immunitaire. »",
  },
  {
    id: "ps-c3",
    maladies: [PSO],
    theme: "comprendre",
    titre: "Des poussées et des accalmies",
    texte: "Le psoriasis évolue par poussées imprévisibles, avec des périodes plus calmes. Certains facteurs peuvent déclencher une poussée : le stress, la fatigue, une peau irritée ou frottée, certains médicaments, le tabac et l'alcool.",
    essaye: "Note dans ton journal ce qui s'est passé les jours avant une poussée : avec le temps, tu repéreras tes propres déclencheurs.",
  },
  {
    id: "ps-c4",
    maladies: [PSO],
    theme: "comprendre",
    titre: "Les traitements",
    texte: "On ne guérit pas définitivement le psoriasis, mais on peut beaucoup réduire les plaques. Le plus souvent, on commence par des crèmes et des soins hydratants. Quand il est étendu ou gênant, ton dermatologue peut proposer d'autres traitements (séances de lumière, comprimés, injections). Poursuis ton traitement le temps prévu, même quand les plaques s'effacent, et n'arrête jamais un traitement sans en parler à ton médecin.",
  },
  {
    id: "ps-c5",
    maladies: [PSO],
    theme: "comprendre",
    titre: "Il peut aussi toucher les articulations",
    texte: "Environ une personne sur cinq avec un psoriasis développe aussi un rhumatisme psoriasique. Les signes à connaître : une articulation douloureuse ou gonflée, un doigt ou un orteil gonflé en entier comme une saucisse, une douleur au talon, une raideur le matin. Plus il est soigné tôt, mieux on protège les articulations.",
    essaye: "Si tu as l'un de ces signes, parles-en à ton médecin ou à ton dermatologue sans attendre ton prochain rendez-vous.",
  },
  {
    id: "ps-an1",
    maladies: [PSO],
    theme: "analyses",
    titre: "Ton suivi va au-delà de la peau",
    texte: "Le psoriasis, surtout quand il est étendu, s'accompagne plus souvent de problèmes de cœur et de vaisseaux. C'est pourquoi les recommandations conseillent de surveiller régulièrement ta tension, ton cholestérol, ta glycémie et ton poids. Avec certains traitements, des prises de sang régulières font aussi partie du suivi.",
  },
  {
    id: "ps-a1",
    maladies: [PSO],
    theme: "assiette",
    titre: "Aucun régime ne guérit le psoriasis",
    texte: "Les experts qui ont passé en revue les études le disent clairement : l'alimentation peut compléter ton traitement, jamais le remplacer. Méfie-toi des promesses de « guérison naturelle » qui demandent d'arrêter un traitement ou de supprimer des familles entières d'aliments.",
  },
  {
    id: "ps-a2",
    maladies: [PSO],
    theme: "assiette",
    titre: "L'alimentation méditerranéenne",
    texte: "Dans une grande étude française, les personnes avec un psoriasis sévère suivaient moins souvent une alimentation de type méditerranéen. Cela ne prouve pas qu'elle soigne, mais c'est une piste simple et bonne pour le cœur : des légumes et des fruits chaque jour, des légumineuses, des céréales complètes, de l'huile d'olive, du poisson et une petite poignée de fruits à coque.",
  },
  {
    id: "ps-p1",
    maladies: [PSO],
    theme: "pese",
    titre: "L'alcool et les poussées",
    texte: "L'alcool fait partie des facteurs qui peuvent déclencher une poussée de psoriasis, et il est plus souvent consommé en excès par les personnes qui en sont atteintes. Le conseil officiel est de le limiter. Avec certains traitements, comme le méthotrexate, il est déconseillé : demande à ton médecin ce qui vaut pour toi.",
  },
  {
    id: "ps-m1",
    maladies: [PSO],
    theme: "micro",
    titre: "Les compléments pour la peau ?",
    texte: "Les experts de la fondation américaine du psoriasis ne recommandent pas de complément alimentaire pour soigner la peau : les études restent de faible qualité. Si tu te demandes si tu manques de vitamine D, seule une prise de sang peut le dire : c'est ton médecin qui décide s'il faut en prendre.",
  },
  {
    id: "ps-f1",
    maladies: [PSO],
    theme: "fatigue",
    titre: "Le stress, le sommeil et le regard des autres",
    texte: "Le stress et la fatigue peuvent déclencher des poussées. Une activité qui te détend, un sommeil suffisant et, si besoin, l'aide d'un psychologue, même pour quelque temps, font partie du soin. Le regard des autres peut peser : en parler à des personnes qui vivent la même chose, par exemple via l'association France Psoriasis, aide beaucoup de gens.",
  },
  {
    id: "ps-o1",
    maladies: [PSO],
    theme: "organisation",
    titre: "Prendre soin de ta peau au quotidien",
    texte: "Hydrate ta peau deux fois par jour avec une crème émolliente. Prends des douches ou des bains tièdes, pas plus de 36 °C. Choisis des vêtements confortables en matières naturelles, qui ne frottent pas. Et protège-toi du soleil : un coup de soleil irrite la peau.",
    essaye: "Garde ta crème hydratante près de ta brosse à dents : c'est plus facile d'y penser matin et soir.",
  },

  // Rhumatisme psoriasique
  {
    id: "rp-c1",
    maladies: [RP],
    theme: "comprendre",
    titre: "Qu'est-ce que le rhumatisme psoriasique ?",
    texte: "C'est un rhumatisme inflammatoire chronique : ton système immunitaire attaque par erreur tes articulations, tes tendons et tes ligaments. Il touche environ 93 000 personnes en France, autant de femmes que d'hommes, et commence le plus souvent entre 30 et 50 ans. Environ 8 personnes sur 10 ont aussi un psoriasis de la peau, mais pas toutes : on peut avoir ce rhumatisme sans plaques.",
  },
  {
    id: "rp-c2",
    maladies: [RP],
    theme: "comprendre",
    titre: "Les signes",
    texte: "Deux signes sont typiques : une douleur là où les tendons s'attachent à l'os (souvent au talon), et un doigt ou un orteil gonflé en entier, comme une saucisse. S'y ajoutent souvent des douleurs qui réveillent la nuit, une raideur le matin, des articulations gonflées et de la fatigue. Les atteintes sont souvent d'un seul côté, et la maladie évolue par poussées.",
    essaye: "Note, au réveil, combien de temps dure ta raideur : c'est un repère précieux pour ton rhumatologue.",
  },
  {
    id: "rp-c3",
    maladies: [RP],
    theme: "comprendre",
    titre: "Les traitements",
    texte: "Pendant une poussée, on soulage avec des anti-inflammatoires ou des infiltrations. Pour éviter les poussées, ton rhumatologue peut proposer un traitement de fond, et pour les formes sévères une biothérapie. La kinésithérapie et des exercices à faire chez toi complètent le traitement. N'arrête jamais un traitement de fond sans en parler à ton médecin.",
  },
  {
    id: "rp-c4",
    maladies: [RP],
    theme: "comprendre",
    titre: "Pourquoi le soigner tôt",
    texte: "Sans traitement, l'inflammation peut laisser des raideurs définitives et déformer les articulations. Bien soignée, la maladie peut rester calme longtemps. Une nouvelle douleur ou un gonflement qui dure, c'est le signal pour en parler à ton rhumatologue.",
  },
  {
    id: "rp-a1",
    maladies: [RP],
    theme: "assiette",
    titre: "L'alimentation ne guérit pas, mais elle compte",
    texte: "Les recommandations européennes conseillent une alimentation saine et équilibrée, en plus de ton traitement et jamais à sa place. Aucun régime particulier n'a fait ses preuves. Des légumes, des fruits, des légumineuses, des céréales complètes, de l'huile d'olive et du poisson sont une bonne base.",
  },
  {
    id: "rp-f1",
    maladies: [RP],
    theme: "fatigue",
    titre: "Bouger aide tes articulations",
    texte: "Une activité physique adaptée fait partie du traitement : la natation et le vélo sont particulièrement indiqués, car ils font travailler les articulations sans les cogner. Ton kinésithérapeute peut te montrer des exercices à faire chez toi. Les jours de poussée, ralentis sans tout arrêter.",
  },
  {
    id: "rp-an1",
    maladies: [RP],
    theme: "analyses",
    titre: "Infections : sois attentive",
    texte: "Beaucoup de traitements de fond et de biothérapies diminuent tes défenses contre les infections. Une fièvre, une toux qui traîne, une brûlure en urinant ou une plaie qui s'infecte méritent d'appeler ton médecin rapidement. Fais le point avec lui sur tes vaccins.",
  },
  {
    id: "rp-an2",
    maladies: [RP],
    theme: "analyses",
    titre: "Ton cœur aussi",
    texte: "Le rhumatisme psoriasique va plus souvent avec un surpoids, une tension élevée ou un excès de sucre dans le sang. C'est pourquoi ton suivi regarde aussi ta tension, ton cholestérol et ta glycémie.",
  },
  {
    id: "rp-m1",
    maladies: [RP],
    theme: "micro",
    titre: "La vitamine D",
    texte: "Dans le rhumatisme psoriasique, les experts de la fondation américaine du psoriasis proposent la vitamine D, avec une recommandation de faible force. Seule une prise de sang dit si tu en manques : c'est ton médecin qui décide s'il faut en prendre.",
  },

  {
    id: "rp-p1",
    maladies: [RP],
    theme: "pese",
    titre: "Et l'alcool ?",
    texte: "Selon les recommandations européennes, de petites quantités d'alcool ont peu de chances de nuire à ton rhumatisme. Avec certains traitements, comme le méthotrexate, il est en revanche déconseillé : demande à ton médecin ce qui vaut pour toi.",
  },

  // Communes aux deux
  {
    id: "psr-a1",
    maladies: [PSO, RP],
    theme: "assiette",
    titre: "Le poids : le levier le mieux prouvé",
    texte: "Si tu es en surpoids, perdre du poids est le conseil alimentaire le plus solide, selon les experts. Dans un essai, la perte de poids a amélioré la qualité de vie de personnes avec un psoriasis. Dans une autre étude, elle a calmé les articulations, les tendons et la peau de personnes avec un rhumatisme psoriasique, d'autant plus que la perte était importante. Pas de régime extrême : fais-toi accompagner par ton médecin ou un diététicien.",
  },
  {
    id: "psr-g1",
    maladies: [PSO, RP],
    theme: "gluten-lait",
    titre: "Faut-il arrêter le gluten ?",
    texte: "Le sans gluten n'est conseillé que si une prise de sang montre des anticorps liés au gluten. La maladie cœliaque est environ deux fois plus fréquente avec un psoriasis : si tu as des troubles digestifs, parles-en à ton médecin avant de supprimer le gluten, car le test n'est fiable que si tu en manges encore.",
  },
  {
    id: "psr-p1",
    maladies: [PSO, RP],
    theme: "pese",
    titre: "Le tabac",
    texte: "Fumer augmente le risque de psoriasis et pèse sur le cœur, déjà plus surveillé dans ta situation. Les recommandations conseillent d'aider les personnes qui fument à arrêter. Tu n'as pas à le faire seule : Tabac Info Service (39 89) t'accompagne gratuitement.",
  },
];
