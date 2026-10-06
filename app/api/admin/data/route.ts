import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { sanitizeSite } from "@/lib/sanitize";
import { getSiteFresh, getStats, saveSite } from "@/lib/store";

async function guard() {
  const a = await getAdmin();
  return a.status === "ok" ? null : NextResponse.json({ error: "unauthorized" }, { status: 401 });
}

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  const [site, stats] = await Promise.all([getSiteFresh(), getStats()]);
  return NextResponse.json({ site, stats });
}

export async function PUT(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const site = sanitizeSite(await req.json());
    await saveSite(site);
    revalidateTag("site", { expire: 0 });
    revalidatePath("/");
    return NextResponse.json({ site });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
