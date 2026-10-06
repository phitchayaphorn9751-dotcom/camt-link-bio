import { after, NextResponse } from "next/server";
import { isLive } from "@/lib/linkutils";
import { addStat, getSite } from "@/lib/store";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const site = await getSite();
  const link = site.links.find((l) => l.id === id && l.type === "link" && l.url && isLive(l));
  if (!link) return NextResponse.redirect(new URL("/", req.url));
  // บันทึกสถิติหลังส่งผู้ใช้ไปแล้ว: กดแล้วไปเว็บปลายทางทันที
  after(() => addStat(id));
  return NextResponse.redirect(link.url, 302);
}
