import type { Regime } from "./recettes";

export type { Regime, Recette } from "./recettes";
export { recettes, recettesPour, estDans } from "./recettes";

export const maladiesChoix: { id: string; label: string; phrase: string }[] = [
  { id: "hashimoto", label: "Hashimoto", phrase: "tu vis avec Hashimoto" },
  { id: "basedow", label: "Basedow", phrase: "tu vis avec la maladie de Basedow" },
  { id: "coeliaque", label: "Maladie cœliaque", phrase: "tu as une maladie cœliaque" },
  { id: "sii", label: "Intestin irritable", phrase: "tu as un intestin irritable" },
  { id: "crohn", label: "Maladie de Crohn", phrase: "tu vis avec la maladie de Crohn" },
  { id: "rectocolite", label: "Rectocolite hémorragique", phrase: "tu vis avec une rectocolite hémorragique" },
  { id: "sopk", label: "SOPK", phrase: "tu as un SOPK" },
  { id: "diabete1", label: "Diabète de type 1", phrase: "tu as un diabète de type 1" },
  { id: "diabete2", label: "Diabète de type 2", phrase: "tu as un diabète de type 2" },
  { id: "lupus", label: "Lupus", phrase: "tu vis avec un lupus" },
  { id: "polyarthrite", label: "Polyarthrite rhumatoïde", phrase: "tu vis avec une polyarthrite rhumatoïde" },
  { id: "psoriasis", label: "Psoriasis", phrase: "tu vis avec un psoriasis" },
  { id: "rhumatisme-psoriasique", label: "Rhumatisme psoriasique", phrase: "tu vis avec un rhumatisme psoriasique" },
];

// Équipement de cuisine : une recette qui demande un appareil absent n'est pas proposée.
// Le robot cuiseur est décoché par défaut (valeur par défaut de equipements_absents en base).
export const EQUIPEMENTS: { id: string; label: string }[] = [
  { id: "four", label: "Four" },
  { id: "plaques", label: "Plaques de cuisson" },
  { id: "micro-ondes", label: "Micro-ondes" },
  { id: "mixeur", label: "Mixeur" },
  { id: "blender", label: "Blender" },
  { id: "batteur", label: "Batteur électrique" },
  { id: "robot-patissier", label: "Robot pâtissier" },
  { id: "robot-cuiseur", label: "Robot cuiseur (Thermomix, Monsieur Cuisine, Companion, Cookeo…)" },
];

export const regimes: { id: Regime; label: string; phrase: string }[] = [
  { id: "sans-lactose", label: "Sans lactose", phrase: "sans lactose" },
  { id: "sans-gluten", label: "Sans gluten", phrase: "sans gluten" },
  { id: "sans-fodmap", label: "Sans FODMAP", phrase: "pauvre en FODMAP" },
  { id: "vegetarien", label: "Végétarien", phrase: "végétarien" },
  { id: "vegan", label: "Vegan", phrase: "vegan" },
  { id: "paleo", label: "Paléo", phrase: "paléo" },
  { id: "keto", label: "Cétogène (keto)", phrase: "cétogène" },
  { id: "anti-inflammatoire", label: "Anti-inflammatoire", phrase: "anti-inflammatoire" },
  { id: "aucun", label: "Aucun en particulier", phrase: "sans régime particulier" },
];

// État de la thyroïde, demandé quand la personne coche Hashimoto.
export const phasesHashimoto: { id: string; label: string; phrase: string }[] = [
  { id: "hypo", label: "En hypothyroïdie", phrase: "en hypothyroïdie" },
  { id: "hyper", label: "En hyperthyroïdie", phrase: "en hyperthyroïdie" },
  { id: "normale", label: "Thyroïde qui fonctionne normalement pour l'instant", phrase: "avec une thyroïde qui fonctionne normalement pour l'instant" },
  { id: "inconnu", label: "Je ne sais pas", phrase: "" },
];

// Carte « Le savais-tu ? » de chaque gêne. `carte` est le texte général, valable quelle que soit la maladie.
// `variantes` remplace ce texte quand la personne a coché une des maladies (ou un des régimes) de `pour`.
type Gene = { id: string; label: string; phrase: string; carte: string; variantes?: { pour: string[]; texte: string }[] };

const THYROIDE = ["hashimoto", "basedow"];
const MICI_SII = ["sii", "crohn", "rectocolite"];
const RHUMATISMES = ["lupus", "polyarthrite"];

export const gGenes: Gene[] = [
  {
    id: "fatigue",
    label: "La fatigue",
    phrase: "la fatigue",
    carte: "Tu n'es pas paresseuse. La fatigue est l'un des symptômes les plus fréquents des maladies chroniques : le corps dépense beaucoup d'énergie pour faire face à la maladie. Cette fatigue n'est pas une simple envie de dormir : elle ne part pas toujours avec une sieste.",
  },
  {
    id: "brouillard",
    label: "Le brouillard mental",
    phrase: "le brouillard mental",
    carte: "Le brouillard mental n'est pas dans ta tête. Beaucoup de personnes avec une maladie chronique le décrivent, et la fatigue, le sommeil et l'alimentation peuvent y jouer un rôle.",
  },
  {
    id: "ballonnements",
    label: "Les ballonnements",
    phrase: "les ballonnements",
    carte: "Ballonnements, crampes, transit perturbé : ces troubles digestifs sont fréquents avec les maladies chroniques. Noter ce que tu manges dans ton journal t'aide à repérer ce qui les déclenche.",
    variantes: [
      {
        pour: ["coeliaque"],
        texte: "Avec la maladie cœliaque, des ballonnements qui durent malgré le régime viennent souvent de traces de gluten cachées : sauces, plats préparés, ustensiles partagés. Noter ce que tu manges dans ton journal t'aide à repérer d'où elles viennent. S'ils persistent, parles-en à ton médecin.",
      },
    ],
  },
  {
    id: "barre",
    label: "Les coups de barre et envies de sucre",
    phrase: "les coups de barre et les envies de sucre",
    carte: "Commencer le repas par les légumes aide : leurs fibres ralentissent l'absorption des sucres et limitent les pics de glycémie, responsables des coups de barre en journée.",
  },
  {
    id: "articulations",
    label: "Les douleurs articulaires ou les raideurs",
    phrase: "les douleurs articulaires",
    carte: "Les douleurs et les raideurs articulaires accompagnent plusieurs maladies chroniques. Une activité physique douce et régulière aide à garder les articulations souples. Note tes douleurs dans ton journal : c'est une information utile pour ton médecin.",
    variantes: [
      {
        pour: RHUMATISMES,
        texte: "Les douleurs et les raideurs du matin sont fréquentes dans les rhumatismes inflammatoires comme la polyarthrite ou le lupus. Aucun aliment ne les fait disparaître, mais une alimentation de type méditerranéen (poissons gras, huile d'olive, légumes, légumineuses) et une activité physique douce et régulière sont recommandées. Note tes douleurs dans ton journal : c'est une information utile pour ton rhumatologue.",
      },
      {
        pour: ["rhumatisme-psoriasique"],
        texte: "Avec le rhumatisme psoriasique, la douleur touche souvent les attaches des tendons, comme le talon, et la raideur est plus forte le matin. Une activité douce comme la natation ou le vélo aide à garder tes articulations souples. Note tes douleurs dans ton journal pour en parler à ton rhumatologue.",
      },
    ],
  },
  {
    id: "transit",
    label: "La diarrhée, la constipation ou les urgences",
    phrase: "le transit difficile",
    carte: "Un transit qui change (diarrhée, constipation, besoins pressants) est fréquent avec beaucoup de maladies chroniques. Boire régulièrement, manger à heures fixes et repérer dans ton journal ce qui déclenche tes symptômes aide beaucoup. Du sang dans les selles, des réveils la nuit pour aller aux toilettes ou une perte de poids inexpliquée doivent toujours être signalés à ton médecin.",
    variantes: [
      {
        pour: MICI_SII,
        texte: "Un transit qui change (diarrhée, constipation, besoins pressants) est fréquent avec l'intestin irritable et les MICI. Boire régulièrement, manger à heures fixes et repérer dans ton journal ce qui déclenche tes symptômes aide beaucoup. Du sang dans les selles, des réveils la nuit pour aller aux toilettes ou une perte de poids inexpliquée doivent toujours être signalés à ton médecin.",
      },
      {
        pour: ["coeliaque"],
        texte: "Avec la maladie cœliaque, un transit perturbé malgré le régime vient souvent de traces de gluten cachées. Repérer dans ton journal ce qui déclenche tes symptômes aide beaucoup. Du sang dans les selles, des réveils la nuit pour aller aux toilettes ou une perte de poids inexpliquée doivent toujours être signalés à ton médecin.",
      },
    ],
  },
  {
    id: "ventre",
    label: "Les douleurs au ventre",
    phrase: "les douleurs au ventre",
    carte: "Les douleurs au ventre ont beaucoup de causes : la digestion, le stress, certains aliments, ou la maladie elle-même. Des repas plus petits et plus fréquents, moins gras et pris au calme sont souvent mieux tolérés. Une douleur forte, inhabituelle ou accompagnée de fièvre demande un avis médical rapide.",
  },
  {
    id: "poids",
    label: "Les variations de poids",
    phrase: "les variations de poids",
    carte: "Le poids peut bouger avec la maladie, ses traitements ou un appétit qui change. Ce n'est pas un manque de volonté. Les régimes très restrictifs aggravent souvent la fatigue et les carences : des repas réguliers, avec des protéines et des légumes à chaque repas, sont une meilleure base. Parle à ton médecin d'un changement rapide, à la hausse comme à la baisse.",
    variantes: [
      {
        pour: THYROIDE,
        texte: "Le poids bouge souvent avec la thyroïde : il a tendance à monter quand elle ralentit et à baisser quand elle s'emballe. Ce n'est pas un manque de volonté. Les régimes très restrictifs aggravent souvent la fatigue et les carences : des repas réguliers, avec des protéines et des légumes à chaque repas, sont une meilleure base. Parle à ton médecin d'un changement rapide, à la hausse comme à la baisse.",
      },
    ],
  },
  {
    id: "glycemie",
    label: "La glycémie difficile à équilibrer",
    phrase: "une glycémie difficile à équilibrer",
    carte: "La glycémie dépend de ce que tu manges, mais aussi du stress, du sommeil, de l'activité physique et des maladies passagères. Associer les féculents à des légumes et à des protéines, et les manger au cours d'un repas plutôt que seuls, aide à éviter les pics. Si tes valeurs restent souvent hors de tes objectifs, fais le point avec ton équipe soignante.",
  },
  {
    id: "palpitations",
    label: "Les palpitations, la nervosité ou la sensation de chaleur",
    phrase: "les palpitations et la nervosité",
    carte: "Palpitations, nervosité et sensation de chaleur peuvent venir du stress, du manque de sommeil ou de la caféine (café, thé, sodas, boissons énergisantes), qui les accentue chez certaines personnes. Parles-en à ton médecin : une simple prise de sang permet aussi de vérifier la thyroïde. Des palpitations fortes ou un essoufflement demandent un avis médical rapide.",
    variantes: [
      {
        pour: THYROIDE,
        texte: "Quand la thyroïde fabrique trop d'hormones (Basedow ou phase d'hyperthyroïdie d'Hashimoto), le cœur s'accélère, on a chaud et on se sent nerveuse. La caféine (café, thé, sodas, boissons énergisantes) peut accentuer ces signes : mieux vaut la limiter pendant cette période. Des palpitations fortes ou un essoufflement doivent être signalés à ton médecin.",
      },
    ],
  },
  {
    id: "froid",
    label: "La frilosité, la peau sèche ou la chute de cheveux",
    phrase: "la frilosité, la peau sèche et la chute de cheveux",
    carte: "Frilosité, peau sèche et chute de cheveux peuvent venir d'un manque de fer ou de zinc, d'une alimentation trop restreinte ou d'une thyroïde qui ralentit. Une prise de sang chez ton médecin permet de faire le point.",
    variantes: [
      {
        pour: ["hashimoto"],
        texte: "Quand la thyroïde ralentit, tout le corps tourne au ralenti : on a froid, la peau sèche et les cheveux tombent plus. Ces signes s'améliorent souvent quand le traitement est bien ajusté, ce qui peut prendre quelques semaines. S'ils persistent, parles-en à ton médecin : un bilan peut aussi vérifier le fer, souvent en cause dans la chute de cheveux.",
      },
      {
        pour: ["coeliaque"],
        texte: "Avec la maladie cœliaque, l'intestin abîmé absorbe moins bien le fer et la vitamine B9, ce qui peut jouer sur la fatigue, la peau et les cheveux. Un régime sans gluten strict aide l'intestin à se réparer. Une prise de sang chez ton médecin permet de vérifier s'il te manque quelque chose.",
      },
    ],
  },
  {
    id: "cycle",
    label: "Les règles irrégulières, l'acné ou la pilosité",
    phrase: "les règles irrégulières, l'acné ou la pilosité",
    carte: "Des règles irrégulières, de l'acné ou une pilosité qui change ont souvent une origine hormonale. Note ton cycle dans ton journal et parles-en à ton médecin ou à ton gynécologue : ces informations l'aideront à trouver la cause.",
    variantes: [
      {
        pour: ["sopk"],
        texte: "Dans le SOPK, l'excès d'hormones dites masculines et la résistance à l'insuline expliquent les règles irrégulières, l'acné et la pilosité. Bouger régulièrement et choisir des glucides qui font monter la glycémie doucement (légumineuses, céréales complètes, légumes) aident à améliorer la sensibilité à l'insuline. Noter ton cycle dans ton journal t'aide à suivre son évolution.",
      },
    ],
  },
  {
    id: "appetit",
    label: "La perte d'appétit, les nausées ou le goût modifié",
    phrase: "la perte d'appétit et les nausées",
    carte: "L'appétit peut baisser et le goût changer avec la maladie, une poussée ou certains traitements. Mange en petites quantités plusieurs fois par jour, privilégie ce qui te fait envie et ce qui est riche en protéines, et bois en dehors des repas si tu te sens vite rassasiée. Si tu perds du poids sans le vouloir, parles-en à ton médecin.",
    variantes: [
      {
        pour: ["cancer"],
        texte: "Pendant les traitements d'un cancer, l'appétit baisse souvent et le goût change. Mange en petites quantités plusieurs fois par jour, privilégie ce qui te fait envie et ce qui est riche en protéines, et bois en dehors des repas si tu te sens vite rassasiée. Si tu perds du poids sans le vouloir, dis-le à ton équipe : un diététicien peut t'aider.",
      },
    ],
  },
  {
    id: "sommeil",
    label: "Le sommeil difficile",
    phrase: "le sommeil difficile",
    carte: "Douleurs, inquiétudes, envies d'aller aux toilettes ou hormones déséquilibrées : beaucoup de maladies chroniques perturbent le sommeil. Des horaires réguliers, moins d'écrans le soir, pas de caféine l'après-midi et un dîner pas trop lourd aident. Note tes nuits dans ton journal pour repérer ce qui les améliore.",
  },
  {
    id: "moral",
    label: "Le moral en baisse ou l'anxiété",
    phrase: "le moral en baisse",
    carte: "Vivre avec une maladie chronique pèse sur le moral. Ce n'est pas une faiblesse. En parler à un proche, à ton médecin ou à un psychologue est une vraie aide. Si tu te sens au bout, n'attends pas : appelle le 3114, numéro national gratuit, 24 h/24.",
    variantes: [
      {
        pour: THYROIDE,
        texte: "Vivre avec une maladie chronique pèse sur le moral, et la thyroïde elle-même peut jouer sur l'humeur quand elle ralentit ou s'emballe. Ce n'est pas une faiblesse. En parler à un proche, à ton médecin ou à un psychologue est une vraie aide. Si tu te sens au bout, n'attends pas : appelle le 3114, numéro national gratuit, 24 h/24.",
      },
      {
        pour: ["coeliaque"],
        texte: "Avec la maladie cœliaque, rester vigilante à chaque repas, au restaurant comme chez les amis, peut peser sur le moral. Ce n'est pas une faiblesse. En parler à un proche, à ton médecin ou à un psychologue est une vraie aide. Si tu te sens au bout, n'attends pas : appelle le 3114, numéro national gratuit, 24 h/24.",
      },
    ],
  },
  {
    id: "dehors",
    label: "Manger dehors sans risque",
    phrase: "manger dehors sans risque",
    carte: "Au restaurant ou chez des amis, préviens à l'avance de ce que tu ne peux pas manger et explique que c'est pour ta santé, pas un choix. Les plats simples (viande ou poisson grillé, légumes, riz, pommes de terre) sont plus faciles à vérifier. L'onglet Map t'aide à trouver des lieux adaptés à ton alimentation.",
    variantes: [
      {
        pour: ["coeliaque", "sans-gluten"],
        texte: "Au restaurant ou chez des amis, le risque vient surtout des traces de gluten : même friteuse, même planche, sauces épaissies à la farine. Préviens à l'avance, explique que c'est médical et pas un choix, et préfère les plats simples (viande ou poisson grillé, légumes, riz, pommes de terre). En cas de doute sur un plat, mieux vaut t'abstenir.",
      },
    ],
  },
];

// Texte de la carte adapté aux maladies et régimes cochés : la première variante qui correspond, sinon le texte général.
export function carteGene(g: Gene, choix: string[]): string {
  return g.variantes?.find((v) => v.pour.some((p) => choix.includes(p)))?.texte ?? g.carte;
}

export const besoins = [
  { id: "manger", label: "Savoir quoi manger", phrase: "savoir quoi manger" },
  { id: "comprendre", label: "Comprendre ma maladie", phrase: "comprendre ta maladie" },
  { id: "suivre", label: "Suivre mes journées", phrase: "suivre tes journées pour voir ce qui t'aide" },
  { id: "rapide", label: "Des idées de repas simples et rapides", phrase: "des idées de repas simples et rapides" },
  { id: "frigo", label: "Cuisiner avec ce que j'ai déjà", phrase: "cuisiner avec ce que tu as déjà" },
  { id: "portions", label: "Adapter mes portions à mes besoins", phrase: "adapter tes portions à tes besoins" },
  { id: "etiquettes", label: "Comprendre les étiquettes et les produits du supermarché", phrase: "comprendre les étiquettes" },
  { id: "cycle", label: "Suivre mon cycle", phrase: "suivre ton cycle" },
  { id: "rdv", label: "Préparer mes rendez-vous médicaux", phrase: "préparer tes rendez-vous médicaux" },
];
