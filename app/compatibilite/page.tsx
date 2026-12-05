import { redirect } from "next/navigation";

// « Puis-je manger ça ? » est maintenant dans l'onglet Recettes.
export default function Compatibilite() {
  redirect("/recettes");
}
