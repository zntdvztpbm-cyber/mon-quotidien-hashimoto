"use server";

import { lecteur } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";

// Un membre tape les ingrédients d'un produit introuvable : on les garde avec le code-barres,
// pour que le prochain scan de ce produit le reconnaisse, pour tout le monde.
export async function enregistrerProduit(code: string, nom: string, ingredients: string): Promise<boolean> {
  const { membre } = await lecteur();
  const propre = String(code).replace(/\D/g, "");
  const liste = ingredients.trim().slice(0, 3000);
  if (!membre || !/^\d{8,14}$/.test(propre) || liste.length < 3) return false;
  const { error } = await clientAdmin()
    .from("produits_alliee")
    .upsert({ code: propre, nom: nom.trim().slice(0, 120) || null, ingredients: liste, ajoute_par: membre, cree_le: new Date().toISOString() }, { onConflict: "code" });
  if (error) console.error("produits_alliee", error.message);
  return !error;
}
