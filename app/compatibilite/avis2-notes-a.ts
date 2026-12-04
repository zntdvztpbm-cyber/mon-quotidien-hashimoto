// Phrases du vérificateur (partie 1) : diabète, SOPK, Crohn, rectocolite, cancer.
export const notes2a: string[] = [
  "Entier et plutôt au cours d'un repas : il fait monter la glycémie bien plus doucement qu'un jus.", // 0
  "Bon choix. En poussée, ou si ton intestin est rétréci, préfère-le cuit, mûr ou sans peau.", // 1
  "Bon choix. En poussée, préfère-le cuit, mûr ou sans peau.", // 2
  "Bon choix, bien lavé. En cas de diarrhée, préfère la compote ou la banane bien mûre.", // 3
  "Peu de glucides et beaucoup de fibres : excellent choix.", // 4
  "Bon choix. En poussée, ou si ton intestin est rétréci, préfère-le cuit, pelé ou mixé.", // 5
  "Bon choix. En poussée, préfère-le cuit, pelé ou mixé, puis reviens progressivement à ton alimentation habituelle.", // 6
  "Bon choix, bien lavé. En cas de diarrhée liée au traitement, préfère-le cuit et en petite quantité.", // 7
  "Rien de particulier à signaler.", // 8
  "Les algues entières sont bien. Évite en revanche les produits contenant du carraghénane, un additif extrait d'algues rouges.", // 9
  "Rien de particulier à signaler. Méfie-toi des compléments à base d'algues.", // 10
  "Bonnes graisses et fibres, en petite poignée.", // 11
  "Riches en fibres : petite quantité en rémission. En poussée, ou si ton intestin est rétréci, plutôt en purée ou à éviter temporairement.", // 12
  "Bonnes graisses et fibres : un bon choix.", // 13
  "Fibres dures (feuilles, peaux, filaments) : bien toléré en rémission en général. En poussée, ou si ton intestin est rétréci, préfère-le très cuit et mixé, ou évite-le temporairement.", // 14
  "Fibres dures : bien toléré en rémission en général. En poussée, préfère-le très cuit et mixé, ou évite-le temporairement.", // 15
  "Bonnes graisses et fibres, très peu de glucides.", // 16
  "Bon choix : bonnes graisses.", // 17
  "Bon choix : bonnes graisses, utiles pour manger assez.", // 18
  "Très salée et grasse : à limiter pour ton cœur et ta tension.", // 19
  "Les experts conseillent de la limiter (graisses saturées, additifs). Une portion occasionnelle reste possible.", // 20
  "Classée cancérogène par l'OMS : le mieux est d'en manger le moins possible. Pendant les traitements, manger assez passe avant.", // 21
  "Produit très transformé, souvent salé, gras ou sucré : lis la ligne « glucides » de l'étiquette.", // 22
  "Les experts conseillent de limiter les produits ultra-transformés (additifs, émulsifiants, maltodextrine, édulcorants).", // 23
  "Produit très transformé : à limiter quand tu manges normalement. Pendant les traitements, manger assez et se faire plaisir comptent d'abord.", // 24
  "Graisses animales à limiter : privilégie l'huile d'olive.", // 25
  "Les experts conseillent de réduire les graisses saturées.", // 26
  "Les experts conseillent de réduire les graisses laitières et les graisses riches en acide myristique (huile de palme, huile de coco).", // 27
  "Pendant les traitements, les graisses aident à manger assez. Quand tu manges normalement, préfère l'huile d'olive.", // 28
  "L'alcool peut faire baisser la glycémie, parfois plusieurs heures après. Occasionnellement, jamais à jeun, avec un repas.", // 29
  "À limiter.", // 30
  "À limiter, selon ta tolérance.", // 31
  "Pour la prévention, le mieux est de ne pas boire d'alcool. Pendant les traitements, les équipes conseillent de l'arrêter.", // 32
  "Beaucoup de sucre, qui arrive vite dans le sang. Garde le sucre rapide pour resucrer les hypoglycémies.", // 33
  "Beaucoup de sucre, qui arrive vite dans le sang.", // 34
  "Boisson sucrée ultra-transformée : à limiter.", // 35
  "Boisson sucrée à limiter quand tu manges normalement.", // 36
  "Sucre pur, absorbé très vite. Garde le sucre rapide pour resucrer les hypoglycémies.", // 37
  "Sucre pur, absorbé très vite.", // 38
  "Sucre pur, absorbé très vite : petite quantité.", // 39
  "Souvent très transformés, avec des additifs : à limiter.", // 40
  "Sucre et additifs : occasionnellement.", // 41
  "Lis l'étiquette : sel, sucre et farine sont fréquents.", // 42
  "Additifs fréquents (épaississants, sulfites) : lis la liste et choisis des produits simples.", // 43
  "Lis l'étiquette : sel, sucre et additifs sont fréquents.", // 44
  "Féculent complet : monte la glycémie plus doucement. Il compte quand même dans tes glucides.", // 45
  "Monte la glycémie plus doucement : utile quand le corps répond moins bien à l'insuline.", // 46
  "Bon choix en rémission. En poussée, ou si ton intestin est rétréci, préfère temporairement du riz ou des pâtes blanches.", // 47
  "Bon choix quand tu manges normalement. En cas de diarrhée liée au traitement, préfère temporairement le riz ou les pâtes blanches.", // 48
  "Peu de glucides, en quantité raisonnable.", // 49
  "Bien toléré en général. Choisis du lait pasteurisé.", // 50
  "Bonne source de calcium et de protéines. Choisis du lait pasteurisé quand tes défenses sont basses.", // 51
  "Les noix nature sont un bon choix, mais les versions salées ou enrobées apportent du sel et parfois du sucre.", // 52
  "Les noix nature sont un bon choix en rémission, mais les versions salées ou enrobées sont très transformées.", // 53
  "Sans sucre, aucun souci.", // 54
  "Selon ta tolérance : note si ça accélère ton transit.", // 55
  "Très peu de glucides, mais gras et salé : petite quantité.", // 56
  "Pas d'interdit général, en quantité raisonnable.", // 57
  "Très peu de lactose, bien toléré en général. Choisis du lait pasteurisé.", // 58
  "Sucré et gras : petite portion. Le chocolat noir contient moins de sucre.", // 59
  "Selon ta tolérance, en quantité raisonnable.", // 60
  "Quelques carrés suffisent. Le chocolat noir est plus intéressant.", // 61
  "Petite portion : sucré et gras. Le chocolat noir contient moins de sucre que le chocolat au lait.", // 62
  "Quelques carrés suffisent : le chocolat noir est plus intéressant.", // 63
  "Très peu de glucides.", // 64
  "C'est du chou : en poussée, mieux vaut l'éviter. En rémission, petite quantité selon ta tolérance.", // 65
  "Demande à ton équipe si tu peux en manger quand tes défenses sont basses.", // 66
  "Fait monter la glycémie vite : petite quantité, à compter dans tes glucides. Garde le sucre rapide pour resucrer les hypoglycémies.", // 67
  "Fait monter la glycémie vite : petite quantité, à compter dans tes glucides.", // 68
  "À garder en petite quantité.", // 69
  "Pas de restriction particulière, en quantité raisonnable.", // 70
  "Pas besoin de le supprimer : l'idée que le sucre « nourrit » la tumeur n'est pas validée. Quand tu manges normalement, garde-le en petite quantité.", // 71
  "Peu de glucides : bonne source de protéines.", // 72
  "Bonne source de protéines.", // 73
];
