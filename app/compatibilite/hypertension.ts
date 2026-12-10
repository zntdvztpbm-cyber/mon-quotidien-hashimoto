// Hypertension : avis selon la richesse en sel (sodium), l'alcool et la réglisse.
// Repères : moins de sel et une alimentation riche en légumes, fruits et laitages peu gras font baisser la tension
// (essai DASH-Sodium, doi:10.1056/NEJM200101043440101). Produits : seuils de sel pour 100 g (repères européens d'étiquetage).
import type { Avis } from "./aliments";

const TRES_SALE = new Set([
  "Bouillon cube", "Sauce soja", "Saucisson sec", "Bacon", "Jambon de Parme", "Jambon Serrano", "Chips aromatisées",
  "Pringles et chips reconstituées", "Oléagineux grillés et salés", "Soupes en sachet ou en brique", "Snacks soufflés, bretzels et biscuits apéritif",
]);
const SALE = new Set([
  "Pain de blé", "Pain sans gluten", "Pain de mie et pain industriel", "Céréales du petit-déjeuner", "Jambon blanc", "Saucisse type knacki ou Strasbourg",
  "Saucisse de Toulouse", "Merguez", "Surimi", "Nuggets et poisson pané", "Bacon végétal", "Comté", "Parmesan", "Emmental", "Gruyère", "Cheddar", "Gouda",
  "Cantal et tomme", "Fromage fondu en portions", "Fromage fondu en tranches", "Fromage à tartiner nature", "Fromage à tartiner ail et fines herbes",
  "Fondue savoyarde", "Choucroute", "Kimchi", "Moutarde", "Ketchup", "Mélanges d'épices", "Sauce tomate du commerce", "Houmous", "Plats préparés", "Pizza",
  "Chips nature", "Frites surgelées", "Cacahuètes enrobées ou aromatisées", "Gâteaux, biscuits et viennoiseries", "Brie et camembert",
]);
const BIEN = new Set(["Légumes", "Fruits", "Légumineuses et soja"]);

export function avisHypertension(nom: string, categorie: string): Avis {
  if (nom === "Sel de table") return ["r", "Le sel fait monter la tension : sale le moins possible, et remplace-le par des herbes, des épices ou du citron."];
  if (nom === "Algues (nori, wakamé, kombu)") return ["o", "Les algues séchées et assaisonnées sont souvent salées : petite quantité."];
  if (nom === "Réglisse") return ["r", "La réglisse fait monter la tension : à éviter."];
  if (TRES_SALE.has(nom)) return ["r", "Très salé : à éviter ou à garder pour de rares occasions."];
  if (["Vin", "Bière", "Cidre"].includes(nom)) return ["o", "L'alcool fait monter la tension : le moins possible."];
  if (nom === "Boissons gazeuses sucrées") return ["o", "Boisson sucrée : à limiter, l'eau reste la meilleure boisson."];
  if (SALE.has(nom)) return ["o", "Contient pas mal de sel : en petite quantité, et pas tous les jours."];
  if (nom === "Lait de vache" || nom === "Yaourt nature" || nom === "Lait et yaourt sans lactose") return ["v", "Bon choix : les laitages peu gras font partie de l'alimentation conseillée contre l'hypertension."];
  if (BIEN.has(categorie) && !/sauce|tomate du commerce/i.test(nom)) return ["v", "Bon choix : légumes, fruits et légumineuses sont au cœur de l'alimentation conseillée contre l'hypertension."];
  if (/nature/.test(nom) && categorie === "Noix et graines") return ["v", "Bon choix, à condition de les prendre nature, sans sel ajouté."];
  return ["v", "Rien de particulier à signaler pour ta tension."];
}
