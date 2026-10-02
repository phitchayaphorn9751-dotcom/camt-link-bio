import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import LinkPage from "@/components/LinkPage";
import { bgVersion } from "@/lib/theme";
import { addStat, getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile, theme, seo } = await getSite();
  const title = seo?.title || `${profile.name} · Link Bio`;
  const description = seo?.description || profile.bio || undefined;
  const v = bgVersion(JSON.stringify([seo, theme.bg1, theme.bg2, theme.text, profile.name, profile.bio, profile.avatar.length]));
  const images = [{ url: `/og?v=${v}`, width: 1200, height: 630 }];
  return {
    title,
    description,
    openGraph: { title, description, type: "website", locale: "th_TH", images },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
  };
}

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
