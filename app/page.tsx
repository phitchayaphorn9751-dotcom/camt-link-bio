import type { Viewport } from "next";
import LinkPage from "@/components/LinkPage";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateViewport(): Promise<Viewport> {
  const { theme } = await getSite();
  return { themeColor: theme.bg1, width: "device-width", initialScale: 1 };
}

export default async function Home() {
  const data = await getSite();
  return (
    <main>
      <LinkPage data={data} />
    </main>
  );
}
