import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get("code");
  if (code) {
    const sb = await supabaseServer();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(`${origin}/admin/login?error=${encodeURIComponent(error.message)}`);
  }
  return NextResponse.redirect(`${origin}/admin`);
}
