import { abonneConnecte } from "@/lib/acces";
import { clientAdmin } from "@/lib/supabase";
import Verificateur from "./Verificateur";
import type { SituationId } from "./avis";

export const metadata = { title: "Puis-je manger ça ? – Alliée" };

export default async function Compatibilite() {
  const { email } = await abonneConnecte();

  const { data: profil } = await clientAdmin()
    .from("abonnes")
    .select("pathologies")
    .eq("email", email.toLowerCase())
    .maybeSingle();
  const pathologies: string[] = profil?.pathologies?.length ? profil.pathologies : ["hashimoto"];

  const disponibles = (["coeliaque", "sii", "hashimoto", "basedow", "lupus", "polyarthrite", "diabete1", "diabete2", "sopk", "crohn", "rectocolite", "cancer"] as SituationId[]).filter((id) => pathologies.includes(id));

  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-10">
      <a href="/savoir" className="text-sm font-semibold text-sauge underline">
        ← Retour aux cartes
      </a>

      <h1 className="mt-4 font-titre text-3xl font-bold">Puis-je manger ça ?</h1>
      <p className="mt-3 leading-relaxed">
        Tape un aliment et vois tout de suite s&rsquo;il est compatible avec ta situation. Vert : tu peux. Orange : à
        vérifier ou en petite quantité. Rouge : à éviter.
      </p>

      {disponibles.length > 0 ? (
        <Verificateur disponibles={disponibles} />
      ) : (
        <div className="mt-8 rounded-2xl border border-sauge/30 bg-white px-5 py-5 leading-relaxed">
          <p className="font-semibold">Pas encore disponible pour ta situation</p>
          <p className="mt-2">
            Pour l&rsquo;instant, ce vérificateur existe pour la maladie cœliaque, l&rsquo;intestin irritable (régime
            pauvre en FODMAP), Hashimoto, Basedow, le lupus et la polyarthrite. Les autres situations arrivent bientôt.
          </p>
          <a href="/situation" className="mt-3 inline-block font-semibold text-sauge underline">
            Modifier ma situation
          </a>
        </div>
      )}

      <p className="mt-12 text-sm leading-relaxed text-brun/70">
        Ce vérificateur est un repère général, pas un avis médical. Les produits industriels changent de recette : lis
        toujours l&rsquo;étiquette. Pour la maladie cœliaque, la contamination croisée (même planche, même poêle) peut
        suffire à te rendre malade. Le régime pauvre en FODMAP est temporaire et se suit avec un diététicien ou un
        médecin. Les portions indiquées sont approximatives. Pour Hashimoto, Basedow, le lupus et la polyarthrite, aucun aliment
        ne soigne la maladie et presque rien n&rsquo;est interdit : ces repères ne remplacent jamais ton traitement.
        Pour tout ce qui touche à tes médicaments, demande conseil à ton médecin ou à ton pharmacien.
      </p>
    </main>
  );
}
