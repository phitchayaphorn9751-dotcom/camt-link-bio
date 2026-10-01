import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/auth";
import { hasSupabase } from "@/lib/store";

export async function POST(req: Request) {
  if (hasSupabase) await (await supabaseServer()).auth.signOut();
  return NextResponse.redirect(new URL("/admin/login", req.url), 303);
}
