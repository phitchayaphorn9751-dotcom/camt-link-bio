import { after } from "next/server";
import { addStat } from "@/lib/store";

/** นับยอดเข้าชมหลังตอบกลับไปแล้ว ไม่ทำให้ผู้เข้าชมต้องรอ */
export async function POST() {
  after(() => addStat("view"));
  return new Response(null, { status: 204 });
}
