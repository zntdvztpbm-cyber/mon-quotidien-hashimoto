// Phrases utilisées par le vérificateur (Hashimoto, Basedow, lupus, polyarthrite).
export const notes: string[] = [
  "Bon choix : fibres et vitamines.", // 0
  "Bon choix : fibres, vitamines et composés protecteurs.", // 1
  "Très riches en iode : un excès peut gêner la thyroïde. Garde-les pour de petites occasions et ne prends jamais de compléments à base d'algues sans avis médical.", // 2
  "Très riches en iode : un excès peut aggraver certaines hyperthyroïdies. À éviter sans avis médical, tout comme le kelp et les compléments à base d'algues.", // 3
  "Aucune restriction pour ta maladie. Méfie-toi seulement des compléments à base d'algues.", // 4
  "Bon choix en petite poignée : bonnes graisses et fibres.", // 5
  "Aucune raison de l'éviter dans le lupus.", // 6
  "Charcuterie très salée : à garder pour de petites occasions.", // 7
  "Charcuterie très salée et peu protectrice pour le cœur, alors que le lupus augmente déjà le risque cardiovasculaire (et que les corticoïdes aggravent l'effet du sel) : à éviter autant que possible.", // 8
  "Charcuterie très salée et riche en graisses saturées : les recommandations conseillent de la limiter fortement. À éviter autant que possible.", // 9
  "Rien n'est interdit, mais mieux vaut lui laisser peu de place : beaucoup de sel, de sucre ou de graisses, et souvent peu de fibres.", // 10
  "Plutôt de l'huile d'olive au quotidien : garde le beurre en petite quantité.", // 11
  "À limiter, comme pour tout le monde.", // 12
  "À limiter : l'alcool peut accentuer les palpitations et la nervosité.", // 13
  "À limiter. Avec certains traitements (comme le méthotrexate), l'alcool est déconseillé : demande à ton médecin.", // 14
  "Beaucoup de sucre, aucun intérêt nutritionnel : à garder pour de petites occasions.", // 15
  "Beaucoup de sucre, et les colas contiennent de la caféine : à éviter dans ta situation.", // 16
  "Très salé. Cuisine plutôt avec des herbes, des épices et du citron.", // 17
  "Contient du gluten. Aucune raison de le supprimer, sauf maladie cœliaque prouvée, mais cette maladie est un peu plus fréquente avec une maladie de la thyroïde : parles-en à ton médecin si tu as des symptômes digestifs.", // 18
  "Aucune raison de supprimer le gluten sans signe précis d'intolérance.", // 19
  "Supprimer le gluten n'est pas recommandé dans la polyarthrite, faute de preuves solides, sauf maladie cœliaque prouvée.", // 20
  "Aucune raison de l'éviter sans signe précis d'intolérance.", // 21
  "Pas de raison de t'en priver : leurs composés ne gênent la thyroïde qu'en très grande quantité et crus. Cuits, ils sont excellents.", // 22
  "Les cacahuètes nature sont un bon choix, mais l'enrobage apporte du sel, du sucre et de la farine.", // 23
  "Le café peut réduire l'absorption du traitement : attends environ 1 heure après la prise avant d'en boire. Demande à ton médecin ou à ton pharmacien le délai adapté à ton traitement.", // 24
  "La caféine accélère encore le cœur et accentue la nervosité : choisis du décaféiné.", // 25
  "Rien de particulier à signaler.", // 26
  "Aucune restriction, en quantité raisonnable.", // 27
  "Fromage assez salé : à garder en petite quantité pour limiter le sel.", // 28
  "Riche en sucre et en graisses : une petite quantité suffit.", // 29
  "Quelques carrés suffisent : il reste sucré et gras.", // 30
  "Il contient de la caféine : garde-le pour de petites quantités.", // 31
  "Aliment fermenté avec des ferments vivants : commence par de petites quantités pour voir comment tu les tolères.", // 32
  "Aliment fermenté intéressant, mais salé : garde de petites quantités.", // 33
  "Même « naturel », le sucre reste à petite dose : une petite quantité suffit.", // 34
  "Bonne source de protéines.", // 35
  "Les fruits de mer sont riches en iode. Demande à ton médecin ou à un diététicien ce qui te convient.", // 36
  "Tu peux en mettre moins ou la remplacer par de la crème de coco, de soja, de riz ou d'amande.", // 37
  "Souvent riches en sucre et pauvres en fibres. Les flocons d'avoine ou le muesli sans sucre ajouté sont de meilleurs choix.", // 38
  "Bois régulièrement, surtout avec la chaleur : les sueurs et les selles plus fréquentes font perdre de l'eau.", // 39
  "Aucune restriction. Préfère les versions complètes quand c'est possible.", // 40
  "Bon choix : fibres et protéines végétales.", // 41
  "Les légumineuses sont un bon choix, mais la version en boîte est souvent salée et sucrée : lis l'étiquette.", // 42
  "Curcuma, gingembre, romarin : de bons alliés en cuisine.", // 43
  "Aucun souci en cuisine. Méfie-toi seulement des compléments à base de plantes, comme le curcuma en gélules.", // 44
  "Les recommandations conseillent de limiter la charcuterie (sel, graisses saturées).", // 45
  "Le jus concentre les sucres sans les fibres : préfère le fruit entier.", // 46
  "Pas de raison de l'éviter. Évite seulement d'en consommer juste à la prise de ton traitement.", // 47
  "Dans une alimentation normale, rien ne justifie de l'éviter.", // 48
  "Bon choix : protéines et fibres.", // 49
  "Très riches en sélénium : quelques noix suffisent, inutile d'en manger beaucoup.", // 50
  "Les noix nature sont un bon choix, mais les versions grillées et salées apportent beaucoup de sel.", // 51
  "Aucun souci, mais le sans gluten n'est utile qu'en cas de maladie cœliaque ou d'intolérance prouvée.", // 52
  "Il peut interagir avec certains médicaments (notamment des immunosuppresseurs) : demande à ton pharmacien ou lis la notice.", // 53
  "Le poisson de mer, surtout le poisson blanc, contient de l'iode. Demande à ton médecin ou à un diététicien ce qui te convient.", // 54
  "Excellent choix : riche en oméga-3.", // 55
  "Bonne source de protéines. Si tu as un doute sur l'iode, demande à ton médecin ou à un diététicien.", // 56
  "Excellent choix : riche en oméga-3, idéal deux fois par semaine.", // 57
  "La vraie réglisse peut faire monter la tension, ce qui est à surveiller si tu prends des corticoïdes. Elle est aussi très sucrée.", // 58
  "Contient du blé (gluten) et beaucoup de sel : petite quantité. Cette maladie est un peu plus fréquente avec une maladie de la thyroïde : parles-en à ton médecin si tu as des symptômes digestifs.", // 59
  "Très salée : à utiliser en très petite quantité.", // 60
  "À utiliser avec modération : goûte avant de saler et cuisine avec des herbes, des épices et du citron.", // 61
  "Le sel iodé apporte de l'iode : demande à ton médecin ou à un diététicien ce qui te convient. Goûte avant de saler.", // 62
  "Par précaution, comme pour le café : attends environ 1 heure après la prise de ton traitement avant d'en boire. Demande à ton médecin ou à ton pharmacien le délai adapté à ton traitement.", // 63
  "La théine est un stimulant : choisis un thé déthéiné ou une tisane.", // 64
  "Bonne source de protéines et de fer.", // 65
  "À garder en petite quantité, au profit du poisson, de la volaille et des légumineuses.", // 66
  "Les recommandations conseillent de limiter la viande rouge au profit du poisson, de la volaille et des légumineuses.", // 67
  "Bonne source de protéines, utile pour protéger tes muscles.", // 68
  "Aliment fermenté bien toléré en général.", // 69
  "Bonne source de protéines et de calcium, utile pour tes os.", // 70
  "Ils n'apportent pas de bénéfice démontré : mieux vaut réduire peu à peu le goût sucré que le remplacer.", // 71
];
