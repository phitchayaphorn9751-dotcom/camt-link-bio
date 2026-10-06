import type { Metadata, Viewport } from "next";
import LinkPage from "@/components/LinkPage";
import PageEffects from "@/components/PageEffects";
import { getSite } from "@/lib/store";
import { bgVersion } from "@/lib/theme";

// หน้านี้สร้างครั้งเดียวแล้วเสิร์ฟจาก CDN: ไม่ถามฐานข้อมูลตอนมีคนเข้า
// (อัปเดตทันทีเมื่อกดบันทึกใน admin ผ่าน revalidateTag/revalidatePath)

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

export default async function Home() {
  const data = await getSite();
  return (
    <main>
      <PageEffects />
      <LinkPage data={data} />
    </main>
  );
}
