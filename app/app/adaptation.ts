// Adaptation silencieuse des recettes : chaque recette est écrite une seule fois, dans sa version de base,
// puis réécrite pour le régime et la maladie de la personne. Rien n'indique qu'elle a été modifiée.
//
// Contraintes :
// - les régimes choisis (sauf « aucun » et anti-inflammatoire, qui n'exclut rien) ;
// - la maladie cœliaque impose toujours le sans gluten ;
// - sans régime, l'intestin irritable donne des recettes pauvres en FODMAP.
import type { Recette } from "./recettes";

export type Contrainte =
  | "vegan"
  | "vegetarien"
  | "keto"
  | "paleo"
  | "sans-fodmap"
  | "sans-lactose"
  | "sans-gluten"
  | "sans-gluten-lactose"
  | "moins-de-sel";

// sans-gluten-lactose : ajoutée quand la personne est à la fois sans gluten et sans lactose (le lait devient une boisson végétale).
const ORDRE: Contrainte[] = ["vegan", "keto", "paleo", "vegetarien", "sans-fodmap", "sans-gluten-lactose", "sans-lactose", "sans-gluten", "moins-de-sel"];

export function contraintesPour(regimes: string[], maladies: string[]): Set<Contrainte> {
  const r = regimes.filter((x) => x && x !== "aucun" && x !== "anti-inflammatoire");
  const c = new Set<Contrainte>(r.filter((x): x is Contrainte => (ORDRE as string[]).includes(x)));
  if (maladies.includes("coeliaque")) c.add("sans-gluten");
  if (r.length === 0 && maladies.includes("sii")) c.add("sans-fodmap");
  if (c.has("vegan")) c.add("vegetarien");
  if (c.has("sans-gluten") && c.has("sans-lactose")) c.add("sans-gluten-lactose");
  return c;
}

// Remplacement : un nouveau nom (la quantité est gardée), une ligne entière (« = »), null pour retirer,
// ou « impossible » quand la recette ne peut pas être adaptée.
type Remplacement = string | null | "impossible";
type Regle = {
  re: RegExp;
  par: Partial<Record<Contrainte, Remplacement>>;
  // mot du titre à remplacer, pour chaque contrainte qui change l'ingrédient
  titre?: [RegExp, Partial<Record<Contrainte, string>>];
  // mots qui désignent l'ingrédient dans l'astuce (les phrases qui en parlent sont retirées s'il change)
  mots?: RegExp;
  // le même ingrédient dans les étapes, pour chaque contrainte
  etape?: [RegExp, Partial<Record<Contrainte, string>>][];
};

const VIANDE: Remplacement = "Tofu ferme";
const R: Regle[] = [
  // Viandes et poissons
  { re: /^Saumon/, par: { vegan: VIANDE, vegetarien: VIANDE }, titre: [/saumon/i, { vegan: "tofu", vegetarien: "tofu" }], mots: /saumon/i, etape: [[/le saumon émietté/g, { vegan: "le tofu en dés", vegetarien: "le tofu en dés" }], [/le saumon/g, { vegan: "le tofu en tranches", vegetarien: "le tofu en tranches" }]] },
  { re: /^Pilons de poulet/, par: { vegan: "=Tofu ferme 150 g", vegetarien: "=Tofu ferme 150 g" }, titre: [/poulet/i, { vegan: "tofu", vegetarien: "tofu" }], mots: /poulet|pilons|viande/i, etape: [
    [/Fais deux ou trois entailles dans la chair de chaque pilon de poulet avec un couteau pointu : la marinade pénétrera mieux\./g, { vegan: "Coupe le tofu en tranches d'environ 1 cm et éponge-les avec du papier absorbant : la marinade adhérera mieux.", vegetarien: "Coupe le tofu en tranches d'environ 1 cm et éponge-les avec du papier absorbant : la marinade adhérera mieux." }],
    [/en piquant un pilon de poulet près de l'os, le jus doit être clair, sans trace rosée\./g, { vegan: "le tofu doit être bien doré.", vegetarien: "le tofu doit être bien doré." }],
    [/les pilons de poulet/g, { vegan: "les tranches de tofu", vegetarien: "les tranches de tofu" }],
  ] },
  { re: /^Haricots verts/, par: { "sans-fodmap": "=Haricots verts 75 g" } },
  { re: /^(Poulet|Dinde|Bœuf|Boeuf|Porc|Veau|Agneau|Canard|Steak)/, par: { vegan: VIANDE, vegetarien: VIANDE }, titre: [/poulet|dinde|bœuf|boeuf|porc|veau|agneau|canard/i, { vegan: "tofu", vegetarien: "tofu" }], mots: /viande|poulet|dinde|bœuf|porc/i, etape: [[/le poulet/g, { vegan: "le tofu", vegetarien: "le tofu" }], [/Fais rôtir le tofu/g, { vegan: "Fais rôtir le tofu", vegetarien: "Fais rôtir le tofu" }]] },
  { re: /^(Poisson|Cabillaud|Colin|Merlu|Thon|Sardines?|Maquereau|Crevettes?)/, par: { vegan: VIANDE, vegetarien: VIANDE }, titre: [/poisson|cabillaud|colin|merlu|thon|sardines?|maquereau|crevettes?/i, { vegan: "tofu", vegetarien: "tofu" }], mots: /poisson|thon|sardine|maquereau|crevette/i },
  { re: /^(Jambon|Lardons|Bacon)/, par: { vegan: "=Tofu fumé 60 g", vegetarien: "=Tofu fumé 60 g", "moins-de-sel": "=Blanc de poulet rôti 60 g" }, mots: /jambon|lardon|bacon/i },
  // Œufs et miel
  { re: /^Œuf \(pour lier\)/, par: { vegan: "=Graines de lin moulues 7 g (mélangées à 20 ml d'eau)" }, mots: /œuf/i, etape: [[/l'œuf/g, { vegan: "les graines de lin mélangées à l'eau" }]] },
  { re: /^Jaune d'œuf pour dorer/, par: { vegan: "=Boisson végétale pour dorer 1 c. à soupe" }, etape: [[/de jaune d'œuf mélangé à un peu de (lait|boisson végétale)/g, { vegan: "d'un peu de boisson végétale" }]] },
  { re: /^Œufs \(pâte à crêpes\)/, par: { vegan: "=Graines de lin moulues 5 g (mélangées à 15 ml d'eau)" }, mots: /œuf/i, etape: [[/les œufs battus/g, { vegan: "les graines de lin mélangées à l'eau" }]] },
  { re: /^Crème de marrons/, par: { keto: "impossible" }, mots: /marron/i },
  { re: /^Œufs \(gâteau\)/, par: { vegan: "=Graines de lin moulues 20 g (mélangées à 60 ml d'eau)" }, mots: /œuf/i, etape: [[/fouette les œufs/g, { vegan: "fouette les graines de lin mélangées à l'eau" }], [/les œufs battus/g, { vegan: "les graines de lin mélangées à l'eau" }], [/l'œuf battu/g, { vegan: "les graines de lin mélangées à l'eau" }]] },
  { re: /^Céréales de blé complet/, par: { "sans-gluten": "=Riz soufflé 30 g", "sans-fodmap": "=Riz soufflé 30 g", paleo: "=Amandes concassées 30 g" }, mots: /céréales/i, etape: [[/les céréales émiettées/g, { "sans-gluten": "le riz soufflé", "sans-fodmap": "le riz soufflé", paleo: "les amandes concassées" }]] },
  { re: /^Farine d'avoine(?! certifiée)/, par: { "sans-gluten": "Farine d'avoine certifiée sans gluten", paleo: "Poudre d'amande", keto: "Poudre d'amande" }, mots: /avoine/i, etape: [[/la farine d'avoine/g, { paleo: "la poudre d'amande", keto: "la poudre d'amande" }]] },
  { re: /^Protéine en poudre(?! sans lactose)/, par: { vegan: "Protéine végétale en poudre", "sans-lactose": "Protéine en poudre sans lactose", "sans-fodmap": "Protéine en poudre sans lactose", paleo: "Protéine de chanvre en poudre" } },
  { re: /^Purée de cacahuète/, par: { paleo: "Purée d'amande" }, mots: /cacahuète/i, etape: [[/la purée de cacahuète/g, { paleo: "la purée d'amande" }]] },
  { re: /^Cacahuètes/, par: { paleo: "Amandes" }, titre: [/cacahuètes/i, { paleo: "amandes" }], mots: /cacahuète/i, etape: [[/les cacahuètes/g, { paleo: "les amandes" }]] },
  { re: /^Pâte à tartiner chocolat-noisette maison(?!, sans sucre)/, par: { keto: "Pâte à tartiner chocolat-noisette maison, sans sucre" } },
  { re: /^Sucre de coco/, par: { "sans-fodmap": "Sucre" }, etape: [[/le sucre de coco/g, { "sans-fodmap": "le sucre" }]] },
  { re: /^Marrons/, par: { keto: "impossible" }, mots: /marron/i },
  { re: /^Sirop de yacon ou sirop d'érable/, par: { "sans-fodmap": "Sirop d'érable" }, mots: /yacon/i },
  { re: /^Sirop de yacon, miel ou sirop d'érable/, par: { vegan: "Sirop de yacon ou sirop d'érable", "sans-fodmap": "Sirop d'érable", keto: "impossible" }, mots: /yacon|miel/i, etape: [[/le sirop ou le miel/g, { vegan: "le sirop", "sans-fodmap": "le sirop d'érable" }]] },
  { re: /^Œufs?(?! \(pour lier\)| \(pâte à crêpes\)| \(gâteau\)| pour dorer)/, par: { vegan: "Tofu soyeux" }, titre: [/omelette/i, { vegan: "brouillade de tofu" }], mots: /œuf/i, etape: [[/Bats les œufs avec le sel, le poivre et la ciboulette ciselée, puis verse-les sur la courgette/g, { vegan: "Écrase le tofu soyeux avec le sel, le poivre et la ciboulette ciselée, puis ajoute-le sur la courgette" }], [/jusqu'à ce que l'omelette soit prise/g, { vegan: "en remuant" }]] },
  { re: /^Miel/, par: { vegan: "Sirop d'érable", "sans-fodmap": "Sirop d'érable", keto: null }, mots: /miel/i },
  // Laitages
  { re: /^Yaourt grec(?! sans lactose)/, par: { vegan: "Yaourt végétal type grec", paleo: "Yaourt de coco nature", "sans-lactose": "Yaourt grec sans lactose", "sans-fodmap": "Yaourt grec sans lactose" }, mots: /yaourt/i, etape: [[/le yaourt grec/g, { vegan: "le yaourt végétal", paleo: "le yaourt de coco", "sans-lactose": "le yaourt" , "sans-fodmap": "le yaourt" }], [/du yaourt/g, { paleo: "du yaourt de coco" }]] },
  { re: /^Œuf pour dorer/, par: { vegan: "=Boisson végétale pour dorer 1 c. à soupe" }, mots: /œuf/i, etape: [[/d'œuf battu/g, { vegan: "de boisson végétale" }], [/Bats l'œuf pour dorer avec (une pincée de sucre et )?un peu d'eau, puis badigeonne délicatement toute l'étoile/g, { vegan: "Badigeonne délicatement toute l'étoile d'un peu de boisson végétale" }]] },
  { re: /^Beurre mou ou margarine végétale ramollie/, par: { vegan: "Margarine végétale ramollie", "sans-lactose": "Margarine végétale ramollie", paleo: "Huile de coco" }, etape: [[/le beurre/g, { vegan: "la margarine", "sans-lactose": "la margarine", paleo: "l'huile de coco" }]] },
  { re: /^Beurre fondu/, par: { vegan: "Huile de coco fondue", "sans-lactose": "Huile de coco fondue" }, etape: [[/le beurre fondu/g, { vegan: "l'huile de coco fondue", "sans-lactose": "l'huile de coco fondue" }]] },
  { re: /^Yaourt nature/, par: { vegan: "Yaourt de soja nature enrichi en calcium", paleo: "Yaourt de coco nature", "sans-lactose": "Yaourt sans lactose", "sans-fodmap": "Yaourt sans lactose" }, titre: [/yaourt/i, { vegan: "yaourt de soja", paleo: "yaourt de coco" }], mots: /yaourt/i, etape: [[/le yaourt nature/g, { vegan: "le yaourt de soja", paleo: "le yaourt de coco", "sans-lactose": "le yaourt sans lactose", "sans-fodmap": "le yaourt sans lactose" }]] },
  { re: /^Fromage blanc/, par: { vegan: "Yaourt de soja nature", paleo: "Yaourt de coco nature", "sans-lactose": "Yaourt sans lactose", "sans-fodmap": "Yaourt sans lactose", keto: "Fromage frais à la crème" }, mots: /fromage blanc/i },
  { re: /^Fromage de brebis/, par: { vegan: "Fromage végétal", paleo: null, "sans-lactose": "Comté", "sans-fodmap": "Comté", "moins-de-sel": "Mozzarella" }, mots: /fromage|brebis/i, etape: [[/, puis le fromage émietté/g, { paleo: "" }], [/le fromage émietté/g, { vegan: "le fromage végétal émietté", "sans-lactose": "le comté en dés", "sans-fodmap": "le comté en dés", "moins-de-sel": "la mozzarella en morceaux" }]] },
  { re: /^Courge butternut/, par: { keto: "Courgette", "sans-fodmap": "Carottes" }, titre: [/courge rôtie/i, { keto: "courgette rôtie", "sans-fodmap": "carottes rôties" }], mots: /courge/i, etape: [[/la courge en dés/g, { keto: "la courgette en dés", "sans-fodmap": "les carottes en rondelles" }], [/la courge rôtie tiède/g, { keto: "la courgette rôtie tiède", "sans-fodmap": "les carottes rôties tièdes" }]] },
  { re: /^Grenade/, par: { keto: null, "sans-fodmap": "=Grenade 25 g" }, titre: [/ et grenade/i, { keto: " et framboises" }], mots: /grenade/i, etape: [[/ et récupère les graines de grenade/g, { keto: "" }]] },
  { re: /^Fromage de chèvre/, par: { vegan: "Fromage végétal", paleo: null, "sans-lactose": "Comté râpé", "sans-fodmap": "Comté râpé" }, titre: [/ et chèvre| au chèvre|chèvre/i, { vegan: " et fromage végétal", paleo: "", "sans-lactose": " et comté", "sans-fodmap": " et comté" }], mots: /fromage|chèvre/i, etape: [[/, puis émiette le fromage de chèvre par-dessus/g, { paleo: "" }], [/émiette le fromage de chèvre/g, { vegan: "émiette le fromage végétal", "sans-lactose": "parsème le comté râpé", "sans-fodmap": "parsème le comté râpé" }]] },
  { re: /^(Parmesan|Comté|Emmental|Gruyère)/, par: { vegan: "Levure maltée", paleo: null, "moins-de-sel": "=Parmesan 5 g" }, mots: /parmesan|comté|emmental|gruyère|fromage/i },
  { re: /^Lait( entier| demi-écrémé)?(?! de coco| végétal| sans lactose| d'amande)/, par: { vegan: "Boisson végétale enrichie en calcium", paleo: "Lait d'amande", keto: "Lait d'amande", "sans-lactose": "Lait sans lactose", "sans-fodmap": "Lait sans lactose", "sans-gluten-lactose": "Boisson végétale enrichie en calcium (soja, amande ou riz, pas d’avoine)" }, mots: /\blait\b/i, etape: [[/\bdu lait\b/g, { vegan: "de la boisson végétale", "sans-gluten-lactose": "de la boisson végétale" }], [/\ble lait\b/g, { vegan: "la boisson végétale", "sans-gluten-lactose": "la boisson végétale" }], [/\blait\b/g, { vegan: "boisson végétale", paleo: "lait d'amande", keto: "lait d'amande", "sans-lactose": "lait sans lactose", "sans-fodmap": "lait sans lactose", "sans-gluten-lactose": "boisson végétale" }]] },
  { re: /^Beurre demi-sel/, par: { vegan: "Margarine végétale", "sans-lactose": "Margarine végétale", "moins-de-sel": "Beurre doux" }, mots: /beurre/i, etape: [[/Sors le beurre/g, { vegan: "Sors la margarine", "sans-lactose": "Sors la margarine" }], [/passe-le/g, { vegan: "passe-la", "sans-lactose": "passe-la" }], [/le beurre/g, { vegan: "la margarine", "sans-lactose": "la margarine" }]] },
  { re: /^Chocolat au lait/, par: { vegan: "Chocolat noir", "sans-lactose": "Chocolat noir" } },
  { re: /^Beurre doux bien froid/, par: { vegan: "Margarine végétale spéciale feuilletage, bien froide", "sans-lactose": "Margarine végétale spéciale feuilletage, bien froide" }, mots: /beurre/i, etape: [[/Le beurre :/g, { vegan: "La margarine :", "sans-lactose": "La margarine :" }], [/le carré de beurre/g, { vegan: "le carré de margarine", "sans-lactose": "le carré de margarine" }], [/le beurre bien froids/g, { vegan: "la margarine bien froides", "sans-lactose": "la margarine bien froides" }], [/le beurre/g, { vegan: "la margarine", "sans-lactose": "la margarine" }], [/place-le/g, { vegan: "place-la", "sans-lactose": "place-la" }], [/aplatis-le/g, { vegan: "aplatis-la", "sans-lactose": "aplatis-la" }], [/Remets-le au frais : il doit rester froid/g, { vegan: "Remets-la au frais : elle doit rester froide", "sans-lactose": "Remets-la au frais : elle doit rester froide" }]] },
  { re: /^Beurre(?! doux bien froid| mou ou margarine| fondu| demi-sel)( mou)?/, par: { vegan: "Huile d'olive", "sans-lactose": "Huile d'olive" }, mots: /beurre/i, etape: [[/le beurre mou|le beurre/g, { vegan: "l'huile d'olive", "sans-lactose": "l'huile d'olive" }]] },
  { re: /^Crème( fraîche)?(?! de (coco|marrons))/, par: { vegan: "Crème de coco", paleo: "Crème de coco", "sans-lactose": "Crème de coco" }, mots: /crème/i },
  // Céréales et féculents
  { re: /^Quinoa/, par: { keto: "Riz de chou-fleur", paleo: "Riz de chou-fleur" }, titre: [/quinoa/i, { keto: "riz de chou-fleur", paleo: "riz de chou-fleur" }], mots: /quinoa/i, etape: [[/le quinoa cuit/g, { keto: "le riz de chou-fleur", paleo: "le riz de chou-fleur" }], [/le quinoa/g, { keto: "le riz de chou-fleur", paleo: "le riz de chou-fleur" }]] },
  { re: /^Riz(?! de chou-fleur)/, par: { keto: "Riz de chou-fleur", paleo: "Riz de chou-fleur" }, titre: [/riz/i, { keto: "riz de chou-fleur", paleo: "riz de chou-fleur" }], mots: /\briz\b/i },
  { re: /^Pâtes/, par: { keto: "Courgettes en spaghettis", paleo: "Courgettes en spaghettis", "sans-gluten": "Pâtes de riz", "sans-fodmap": "Pâtes de riz" }, mots: /pâtes/i },
  { re: /^(Patate douce|Pomme de terre|Pommes de terre)/, par: { keto: "Chou-fleur", "sans-fodmap": "Pomme de terre" }, titre: [/patate douce|pommes? de terre/i, { keto: "chou-fleur", "sans-fodmap": "pomme de terre" }], mots: /patate douce|pomme de terre/i, etape: [[/Lave la patate douce sans l'éplucher et coupe-la en (deux dans la longueur\. Badigeonne la face coupée|rondelles d'environ 1 cm\. Badigeonne-les)/g, { keto: "Coupe le chou-fleur en tranches d'environ 2 cm. Badigeonne-les" }], [/Pose la patate douce sur la plaque, face coupée contre le papier\./g, { keto: "Pose les tranches de chou-fleur à plat sur la plaque." }], [/La patate douce est cuite/g, { keto: "Le chou-fleur est cuit" }], [/Coupe la patate douce en deux dans la longueur, badigeonne-la/g, { keto: "Coupe le chou-fleur en tranches épaisses, badigeonne-les" }], [/la patate douce côté chair contre le papier/g, { keto: "les tranches de chou-fleur à plat" }], [/Coupe la patate douce en rondelles épaisses, badigeonne-les/g, { keto: "Coupe le chou-fleur en tranches épaisses, badigeonne-les" }], [/(et|avec|ajoute) la patate douce/g, { keto: "$1 le chou-fleur" }], [/la patate douce en petits cubes/g, { keto: "le chou-fleur en petits bouquets" }], [/les cubes de patate douce/g, { keto: "le chou-fleur" }], [/patate douce/g, { "sans-fodmap": "pomme de terre" }]] },
  { re: /^(Flocons|Porridge)/, par: { keto: "impossible", paleo: "impossible" }, mots: /flocons/i },
  { re: /^Flocons d'avoine(?! certifiés)/, par: { "sans-gluten": "Flocons d'avoine certifiés sans gluten" } },
  { re: /^Flocons de sarrasin(?! certifiés)/, par: { "sans-gluten": "Flocons de sarrasin certifiés sans gluten" } },
  { re: /^(Farine de blé( T\d+)?|Farine(?= \d))/, par: { keto: "Poudre d'amande", paleo: "Poudre d'amande", "sans-gluten": "Farine de riz", "sans-fodmap": "Farine de riz" }, mots: /farine/i , etape: [[/la farine/g, { keto: "la poudre d'amande", paleo: "la poudre d'amande" }], [/un peu de farine/g, { keto: "un peu de poudre d'amande", paleo: "un peu de poudre d'amande" }]] },
  { re: /^Pain/, par: { keto: "impossible", paleo: "impossible", "sans-gluten": "Pain sans gluten", "sans-fodmap": "Pain au levain d'épeautre" }, mots: /\bpain\b/i },
  { re: /^(Semoule|Boulgour|Couscous)/, par: { keto: "Riz de chou-fleur", paleo: "Riz de chou-fleur", "sans-gluten": "Quinoa", "sans-fodmap": "Quinoa" }, mots: /semoule|boulgour|couscous/i },
  { re: /^Sauce soja/, par: { "sans-gluten": "Tamari sans gluten", "moins-de-sel": "Sauce soja réduite en sel", paleo: "Aminos de coco" }, mots: /soja/i },
  { re: /^Chapelure/, par: { "sans-gluten": "Chapelure sans gluten", keto: "Poudre d'amande", paleo: "Poudre d'amande" } },
  // Légumineuses
  { re: /^Lentilles/, par: { keto: "=Chou-fleur 200 g", paleo: "=Chou-fleur 200 g", "sans-fodmap": "=Tofu ferme 120 g" }, titre: [/lentilles( corail)?/i, { keto: "chou-fleur", paleo: "chou-fleur", "sans-fodmap": "tofu" }], mots: /lentilles/i, etape: [[/Rince les lentilles à l'eau froide\. /g, { keto: "", paleo: "", "sans-fodmap": "" }], [/les lentilles/g, { keto: "le chou-fleur émincé", paleo: "le chou-fleur émincé", "sans-fodmap": "le tofu en dés" }]] },
  { re: /^Pois chiches/, par: { keto: "=Chou-fleur 200 g", paleo: "=Chou-fleur 200 g", "sans-fodmap": "=Pois chiches en conserve rincés 40 g" }, titre: [/pois chiches/i, { keto: "chou-fleur", paleo: "chou-fleur" }], mots: /pois chiches/i },
  { re: /^Haricots rouges/, par: { keto: "=Chou-fleur 200 g", paleo: "=Chou-fleur 200 g" }, mots: /haricots/i },
  // Légumes et fruits
  { re: /^Oignon/, par: { "sans-fodmap": "Vert de poireau" }, mots: /oignon/i, etape: [[/l'oignon/g, { "sans-fodmap": "le vert de poireau" }]] },
  { re: /^Ail/, par: { "sans-fodmap": "Huile infusée à l'ail" }, mots: /\bail\b/i, etape: [[/la moitié de l'ail écrasé/g, { "sans-fodmap": "la moitié de l'huile infusée à l'ail" }], [/le reste de l'ail/g, { "sans-fodmap": "le reste de l'huile infusée à l'ail" }], [/l'ail écrasé/g, { "sans-fodmap": "l'huile infusée à l'ail" }]] },
  { re: /^Champignons?/, par: { "sans-fodmap": "Courgette" }, mots: /champignon/i },
  { re: /^(Pomme|Poire)(?! de terre)/, par: { "sans-fodmap": "Kiwi", keto: "Framboises" }, mots: /pomme|poire/i },
  { re: /^Bananes?\b(?!.*ferme)/, par: { "sans-fodmap": "Bananes bien fermes" } },
  { re: /^Banane/, par: { keto: "impossible" }, mots: /banane/i },
  { re: /^(Kiwi|Orange|Clémentine|Mangue|Ananas)/, par: { keto: "Framboises" }, mots: /kiwi|orange|clémentine|mangue|ananas/i, etape: [[/Coupe la clémentine en quartiers/g, { keto: "Coupe les framboises en deux" }]] },
  // Sucres
  { re: /^(Sucre|Sirop d'érable|Sirop d'agave|Dattes)/, par: { keto: null }, mots: /sucre|sirop|dattes/i, etape: [[/le sucre, /g, { keto: "" }]] },
  { re: /^Farine de riz/, par: { keto: "Poudre d'amande", paleo: "Poudre d'amande" }, mots: /farine/i, etape: [[/la farine de riz/g, { keto: "la poudre d'amande", paleo: "la poudre d'amande" }], [/la farine/g, { keto: "la poudre d'amande", paleo: "la poudre d'amande" }]] },
  // Sel
  { re: /^Sel (\d+(?:,\d+)?) g/, par: { "moins-de-sel": "=Sel 0,5 g" } },
  { re: /^Bouillon/, par: { "moins-de-sel": "Bouillon maison sans sel ajouté" }, mots: /bouillon/i },
];

function remplacer(ligne: string, regle: Regle, par: Remplacement & string): string {
  if (par.startsWith("=")) return par.slice(1);
  const m = ligne.match(regle.re);
  return m ? par + ligne.slice(m[0].length) : par;
}

// Une recette réécrite pour ces contraintes, ou null si elle ne peut pas l'être.
export function adapterRecette(recette: Recette, c: Set<Contrainte>): Recette | null {
  if (c.size === 0) return recette;
  if (recette.sauf?.some((x) => c.has(x as Contrainte))) return null;
  let titre = recette.titre;
  let etapes = recette.etapes;
  const motsRetires: RegExp[] = [];
  const ingredients: string[] = [];
  for (const depart of recette.ingredients) {
    let ligne: string | null = depart;
    // Plusieurs passes : un remplacement peut lui-même devoir être adapté (yaourt → yaourt sans lactose → …).
    for (let passe = 0; passe < 3 && ligne; passe++) {
      const regle = R.find((r) => r.re.test(ligne as string) && ORDRE.some((k) => c.has(k) && k in r.par));
      if (!regle) break;
      const k = ORDRE.find((x) => c.has(x) && x in regle.par) as Contrainte;
      const par = regle.par[k] as Remplacement;
      if (par === "impossible") return null;
      if (regle.titre && regle.titre[1][k] !== undefined) titre = titre.replace(regle.titre[0], regle.titre[1][k] as string);
      if (regle.mots) motsRetires.push(regle.mots);
      for (const [re, par] of regle.etape ?? []) {
        const mot = par[k];
        if (mot !== undefined && etapes) etapes = etapes.map((e) => e.replace(re, mot));
      }
      if (par === null) {
        ligne = null;
        break;
      }
      const nouvelle = remplacer(ligne, regle, par);
      if (nouvelle === ligne) break;
      ligne = nouvelle;
    }
    if (ligne) ingredients.push(ligne);
  }
  titre = titre.replace(/\s{2,}/g, " ").replace(/\s,/g, ",").trim();
  titre = titre.charAt(0).toUpperCase() + titre.slice(1);
  // Astuce : on retire les phrases qui parlent d'un ingrédient remplacé, pour ne rien affirmer de faux.
  // Une phrase qui renvoie à la précédente (« cet effet », « Ensemble »…) part avec elle.
  const phrases = recette.astuce.split(/(?<=[.!?])\s+/);
  const gardees: string[] = [];
  let precedenteRetiree = false;
  for (const p of phrases) {
    const retirer: boolean = motsRetires.some((m) => m.test(p)) || (precedenteRetiree && /\bcet effet\b|^(Ensemble|Ils|Elles|Cela|Ça)\b/.test(p));
    if (!retirer) gardees.push(p);
    precedenteRetiree = retirer;
  }
  const astuce = gardees.join(" ");
  return { ...recette, titre, ingredients, astuce, etapes: etapes?.filter((e) => e.trim() !== "") };
}
