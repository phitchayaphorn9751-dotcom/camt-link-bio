import { NextResponse } from "next/server";
import { ping } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Vercel Cron เรียกวันละครั้ง เพื่อให้ฐานข้อมูล Supabase (แผน Free) ไม่ถูก pause เมื่อไม่มีคนเข้าเว็บ */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ ok: await ping() });
}
