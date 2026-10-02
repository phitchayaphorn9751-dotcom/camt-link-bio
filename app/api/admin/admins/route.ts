import { NextResponse } from "next/server";
import { getAdmin, ownerEmails } from "@/lib/auth";
import { getAdminEmails, saveAdminEmails } from "@/lib/store";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function guard() {
  const a = await getAdmin();
  return a.status === "ok" ? a : null;
}

export async function GET() {
  const me = await guard();
  if (!me) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ owners: ownerEmails(), admins: await getAdminEmails(), me: me.email });
}

export async function POST(req: Request) {
  const me = await guard();
  if (!me) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const email = String((await req.json().catch(() => ({}))).email ?? "").trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 120) return NextResponse.json({ error: "รูปแบบอีเมลไม่ถูกต้อง" }, { status: 400 });
  const list = await getAdminEmails();
  if (ownerEmails().includes(email) || list.includes(email)) return NextResponse.json({ error: "อีเมลนี้เป็นแอดมินอยู่แล้ว" }, { status: 409 });
  if (list.length >= 50) return NextResponse.json({ error: "เพิ่มได้สูงสุด 50 คน" }, { status: 400 });
  const next = [...list, email];
  await saveAdminEmails(next);
  return NextResponse.json({ owners: ownerEmails(), admins: next });
}

export async function DELETE(req: Request) {
  const me = await guard();
  if (!me) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const email = String((await req.json().catch(() => ({}))).email ?? "").trim().toLowerCase();
  if (email === me.email.toLowerCase()) return NextResponse.json({ error: "ลบตัวเองไม่ได้" }, { status: 400 });
  if (ownerEmails().includes(email)) return NextResponse.json({ error: "เจ้าของระบบลบไม่ได้" }, { status: 400 });
  const next = (await getAdminEmails()).filter((e) => e !== email);
  await saveAdminEmails(next);
  return NextResponse.json({ owners: ownerEmails(), admins: next });
}
