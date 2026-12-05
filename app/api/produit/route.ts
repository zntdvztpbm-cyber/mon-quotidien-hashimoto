import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code") ?? "";
  if (!/^\d{8,14}$/.test(code)) return NextResponse.json({ erreur: "code" }, { status: 400 });
  const champs =
    "product_name,product_name_fr,generic_name_fr,brands,ingredients_text_fr,ingredients_text,allergens_tags,traces_tags,additives_tags,labels_tags,nova_group,nutriments,image_front_small_url";
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${champs}`, {
      headers: { "User-Agent": "Alliee/1.0 (https://mon-quotidien-hashimoto-6uuv.vercel.app)" },
      next: { revalidate: 86400 },
    });
    if (!r.ok) return NextResponse.json({ trouve: false });
    const j = await r.json();
    if (j.status !== 1 || !j.product) return NextResponse.json({ trouve: false });
    return NextResponse.json({ trouve: true, produit: j.product });
  } catch {
    return NextResponse.json({ erreur: "reseau" }, { status: 502 });
  }
}
