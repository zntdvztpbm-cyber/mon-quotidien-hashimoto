import { notFound } from "next/navigation";
import { trouverRubrique } from "../../../rubriques";
import ListeRecettes from "../../../ListeRecettes";
import { estDans } from "../../../../app/donnees";

export default async function PageDetail({ params, searchParams }: { params: Promise<{ rubrique: string; sous: string; detail: string }>; searchParams: Promise<{ regime?: string }> }) {
  const { rubrique, sous, detail } = await params;
  const r = trouverRubrique(rubrique);
  const s = r?.sous.find((x) => x.id === sous);
  const d = s?.sous?.find((x) => x.id === detail);
  if (!r || !s || !d) notFound();
  const { regime } = await searchParams;
  return (
    <ListeRecettes
      titre={d.label}
      retour={{ href: `/recettes/${r.id}/${s.id}`, label: s.label }}
      ici={`/recettes/${r.id}/${s.id}/${d.id}`}
      garder={(x) => estDans(x, r.id, s.id, d.id)}
      regime={regime}
    />
  );
}
