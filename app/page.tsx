import LinkPage from "@/components/LinkPage";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Home() {
  const data = await getSite();
  return (
    <main className="min-h-screen">
      <LinkPage data={data} />
    </main>
  );
}
