import type { Viewport } from "next";
import { redirect } from "next/navigation";
import LinkPage from "@/components/LinkPage";
import { addStat, getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateViewport(): Promise<Viewport> {
  const { theme } = await getSite();
  return { themeColor: theme.bg1, width: "device-width", initialScale: 1 };
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; error_description?: string }>;
}) {
  // ถ้า Supabase ส่งผลล็อกอินกลับมาที่หน้าแรก ให้ส่งต่อไปจัดการที่ที่ถูกต้อง
  const q = await searchParams;
  if (q.code) redirect(`/auth/callback?code=${encodeURIComponent(q.code)}`);
  if (q.error_description) redirect(`/admin/login?error=${encodeURIComponent(q.error_description)}`);
  const data = await getSite();
  await addStat("view");
  return (
    <main>
      <LinkPage data={data} />
    </main>
  );
}
