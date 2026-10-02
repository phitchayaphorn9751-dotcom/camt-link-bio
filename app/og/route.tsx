import { ImageResponse } from "next/og";
import fs from "node:fs/promises";
import path from "node:path";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

const font = (f: string) => fs.readFile(path.join(process.cwd(), "assets", "fonts", f));

/**
 * รูปตัวอย่างเวลาแชร์ลิงก์ (1200×630): ใช้รูปที่อัปโหลด/สร้างไว้ในหน้า admin
 * ถ้าไม่มี สร้างการ์ดง่าย ๆ จากธีม โลโก้ และชื่อ
 * หมายเหตุ: Satori จัดวางวรรณยุกต์ไทยที่ซ้อนกับสระไม่ถูก (เช่น "สื่อ") จึงไม่ใส่คำอธิบายภาษาไทยในรูปนี้
 * ถ้าต้องการรูปที่มีข้อความไทยครบ ให้กด "สร้างรูปจากธีมนี้" ในหน้า admin (วาดด้วยเบราว์เซอร์)
 */
export async function GET() {
  const site = await getSite();
  const custom = site.seo?.image?.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  const cache = { "Cache-Control": "public, max-age=3600, s-maxage=3600" };
  if (custom) return new Response(Buffer.from(custom[2], "base64"), { headers: { "Content-Type": custom[1], ...cache } });

  const { profile, theme } = site;
  let logo = profile.avatar;
  if (logo.startsWith("/")) logo = `data:image/png;base64,${(await fs.readFile(path.join(process.cwd(), "public", logo))).toString("base64")}`;
  if (!logo.startsWith("data:")) logo = "";

  const [thai600, latin600] = await Promise.all([font("anuphan-thai-600-normal.woff"), font("anuphan-latin-600-normal.woff")]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: `linear-gradient(165deg, ${theme.bg1}, ${theme.bg2})`, color: theme.text, fontFamily: "Anuphan", gap: 24 }}>
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} width={220} height={220} alt="" style={{ borderRadius: 999, background: "#fff", padding: 20, objectFit: "contain" }} />
        )}
        <div style={{ fontSize: 84, fontWeight: 600 }}>{profile.name}</div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: cache,
      fonts: [
        { name: "Anuphan", data: thai600, weight: 600, style: "normal" },
        { name: "Anuphan", data: latin600, weight: 600, style: "normal" },
      ],
    },
  );
}
