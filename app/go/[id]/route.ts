import { NextResponse } from "next/server";
import { addClick, getSite } from "@/lib/store";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const site = await getSite();
  const link = site.links.find((l) => l.id === id && l.active && l.url);
  if (!link) return NextResponse.redirect(new URL("/", req.url));
  await addClick(id);
  return NextResponse.redirect(link.url, 302);
}
