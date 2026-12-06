import { NextResponse } from "next/server";

// Recherche d'une ville ou d'une adresse (OpenStreetMap / Nominatim), une recherche à la fois.
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 120);
  if (q.length < 2) return NextResponse.json({ trouve: false });
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=fr&q=${encodeURIComponent(q)}`, {
      headers: { "User-Agent": "Alliee/1.0 (application de nutrition)" },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 604800 },
    });
    const [premier] = (await r.json()) as { lat: string; lon: string; boundingbox: string[]; display_name: string }[];
    if (!premier) return NextResponse.json({ trouve: false });
    const [s, n, w, e] = premier.boundingbox.map(Number);
    return NextResponse.json({ trouve: true, lat: Number(premier.lat), lon: Number(premier.lon), bbox: [w, s, e, n], nom: premier.display_name });
  } catch {
    return NextResponse.json({ trouve: false });
  }
}
