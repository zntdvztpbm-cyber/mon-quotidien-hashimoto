import type { Carte } from "./donnees";

// Hashimoto : l'hypothyroïdie. Basedow : l'hyperthyroïdie.
export const cartes8: Carte[] = [
  {
    "id": "hypo-1",
    "maladies": [
      "hashimoto"
    ],
    "theme": "comprendre",
    "titre": "Hashimoto et hypothyroïdie, quelle différence ?",
    "texte": "Hashimoto, c'est la cause : ton système immunitaire attaque ta thyroïde. L'hypothyroïdie, c'est la conséquence possible : ta thyroïde ne fabrique plus assez d'hormones. Au début, elle compense souvent et fonctionne normalement. Avec le temps, beaucoup de personnes passent en hypothyroïdie, d'abord légère, puis parfois franche. Hashimoto est la première cause d'hypothyroïdie dans les pays où l'on mange assez d'iode."
  },
  {
    "id": "hypo-2",
    "maladies": [
      "hashimoto"
    ],
    "theme": "comprendre",
    "titre": "Les signes d'une thyroïde qui ralentit",
    "texte": "Fatigue, frilosité, prise de poids modérée, constipation, peau sèche, cheveux qui tombent, crampes, sensation de ralentissement, moral en baisse, règles plus abondantes ou irrégulières. Ces signes sont fréquents et peu spécifiques : seule une prise de sang (TSH, T4 libre) permet de savoir si ta thyroïde ralentit."
  },
  {
    "id": "hypo-3",
    "maladies": [
      "hashimoto"
    ],
    "theme": "analyses",
    "titre": "Hypothyroïdie fruste ou avérée",
    "texte": "TSH élevée et T4 libre normale : on parle d'hypothyroïdie fruste. Elle est fréquente, et souvent due à Hashimoto. Beaucoup de personnes sont simplement surveillées, sans traitement. Un traitement peut être proposé si la TSH dépasse nettement la normale ou en cas de symptômes, et c'est ton médecin qui décide. TSH élevée et T4 libre basse : c'est une hypothyroïdie avérée, qui se traite. Avec des anticorps anti-TPO, le risque de passer à la forme avérée est plus grand, d'où l'intérêt d'un suivi régulier."
  },
  {
    "id": "hypo-4",
    "maladies": [
      "hashimoto"
    ],
    "theme": "analyses",
    "titre": "Le traitement de l'hypothyroïdie",
    "texte": "La lévothyroxine est la même hormone que celle que fabrique ta thyroïde : elle remplace ce qui manque. C'est le traitement de référence, et les autres formes (extraits, associations) n'ont pas montré qu'elles faisaient mieux. Ta dose est ajustée selon ta TSH, contrôlée en général 6 à 8 semaines après un changement de dose ou de marque. Si tu prévois une grossesse ou si tu es enceinte, préviens vite ton médecin : les besoins augmentent souvent."
  },
  {
    "id": "hypo-5",
    "maladies": [
      "hashimoto"
    ],
    "theme": "comprendre",
    "titre": "Quand la thyroïde s'emballe au début",
    "texte": "Au début de la maladie, l'inflammation peut libérer d'un coup les hormones stockées dans la thyroïde. Pendant quelques semaines, tu peux avoir les signes d'une thyroïde qui s'emballe : cœur rapide, nervosité, chaleur, perte de poids. C'est passager, généralement un à deux mois, puis la thyroïde ralentit. Signale-le à ton médecin : il fera la différence avec d'autres causes."
  },
  {
    "id": "hypo-6",
    "maladies": [
      "hashimoto"
    ],
    "theme": "comprendre",
    "titre": "Le traitement ne fait pas tout",
    "texte": "La lévothyroxine t'apporte de la T4, une hormone « de réserve ». Pour agir, ton corps doit la transformer en T3, la forme active. Cette transformation se fait surtout dans le foie, les reins et les muscles, grâce à des enzymes qui ont besoin de sélénium, de fer et de zinc. Si elle se fait moins bien (carences, inflammation, maladie du foie, alimentation trop restrictive) ou si ton traitement est mal absorbé (maladie cœliaque, gastrite, prise trop près du café ou des compléments), des symptômes peuvent persister même quand ta TSH est correcte. Le rôle d'un intestin « poreux » est une piste étudiée, mais pas encore prouvée. Si tu te sens toujours mal, parles-en à ton médecin : il peut vérifier ta T3 libre, tes carences et l'absorption de ton traitement."
  },
  {
    "id": "hyper-1",
    "maladies": [
      "basedow"
    ],
    "theme": "comprendre",
    "titre": "Basedow et hyperthyroïdie, quelle différence ?",
    "texte": "Basedow, c'est la cause : des anticorps stimulent ta thyroïde en permanence. L'hyperthyroïdie, c'est la conséquence : ta thyroïde fabrique trop d'hormones. Une hyperthyroïdie peut aussi venir d'autres causes : des nodules qui fonctionnent tout seuls, une inflammation passagère de la thyroïde, un excès d'iode ou de traitement hormonal. Le dosage des anticorps anti-récepteur de la TSH aide ton médecin à confirmer qu'il s'agit bien de Basedow."
  },
  {
    "id": "hyper-2",
    "maladies": [
      "basedow"
    ],
    "theme": "analyses",
    "titre": "Hyperthyroïdie fruste ou avérée",
    "texte": "TSH basse avec T4 et T3 libres normales : on parle d'hyperthyroïdie fruste. Basedow peut en être la cause, tout comme certains nodules. Quand la TSH est juste un peu basse chez une personne jeune sans symptômes, on surveille souvent sans traiter. Un traitement se discute si la TSH est très basse, surtout après 65 ans, en cas de symptômes ou de problème au cœur, et c'est ton médecin qui décide. TSH basse avec T4 ou T3 libre élevée : c'est une hyperthyroïdie avérée, qui se traite."
  },
  {
    "id": "hyper-3",
    "maladies": [
      "basedow"
    ],
    "theme": "analyses",
    "titre": "Quand le traitement freine trop",
    "texte": "Ton traitement antithyroïdien freine ta thyroïde. S'il la freine un peu trop, elle peut se mettre à ralentir : fatigue, frilosité, prise de poids, constipation, peau sèche. C'est pour ça que les prises de sang sont rapprochées au début, le temps d'ajuster le traitement. Si tu ressens ces signes, ne l'arrête pas et ne le modifie pas toi-même : parles-en à ton médecin."
  },
  {
    "id": "hyper-4",
    "maladies": [
      "basedow"
    ],
    "theme": "comprendre",
    "titre": "Des années plus tard, la thyroïde peut ralentir",
    "texte": "Même après une rémission, Basedow reste une maladie auto-immune. Chez certaines personnes, la thyroïde finit par ralentir des années plus tard, parfois sans aucun traitement : dans une étude qui a suivi des patients pendant 20 ans, c'était le cas d'environ 1 personne sur 10. Une fatigue inhabituelle, une frilosité ou une prise de poids méritent donc une prise de sang, même longtemps après."
  }
];
