import Verification from "./Verification";

export const metadata = { title: "Merci – Alliée" };

export default async function Merci({ searchParams }: { searchParams: Promise<{ session?: string }> }) {
  const { session } = await searchParams;
  return (
    <main className="mx-auto max-w-xl px-6 pb-16 pt-12">
      <Verification session={session ?? ""} />
    </main>
  );
}
