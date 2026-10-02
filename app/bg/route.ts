import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

/** ส่งรูปพื้นหลังเป็นไฟล์รูปจริง (ไม่ฝังใน HTML) พร้อมแคชยาว: URL เปลี่ยนตาม ?v= เมื่อเปลี่ยนรูป */
export async function GET() {
  const img = (await getSite()).theme.bgImage;
  const m = img?.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!m) return new Response(null, { status: 404 });
  return new Response(Buffer.from(m[2], "base64"), {
    headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
