import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getAdminEmails, hasSupabase } from "./store";

export const ownerEmails = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

export async function supabaseServer() {
  const jar = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => jar.getAll(),
        setAll: (list) => {
          try {
            list.forEach(({ name, value, options }) => jar.set(name, value, options));
          } catch {
            // เรียกจาก Server Component: เขียน cookie ไม่ได้ ข้ามไป
          }
        },
      },
    },
  );
}

export type AdminState =
  | { status: "ok"; email: string; owner: boolean; dev?: boolean }
  | { status: "anon" }
  | { status: "forbidden"; email: string };

export async function getAdmin(): Promise<AdminState> {
  if (!hasSupabase) {
    // โหมดพัฒนาในเครื่องเท่านั้น: ไม่ต้องล็อกอิน
    return process.env.NODE_ENV === "production"
      ? { status: "anon" }
      : { status: "ok", email: "dev@localhost", owner: true, dev: true };
  }
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (!email) return { status: "anon" };
  if (ownerEmails().includes(email)) return { status: "ok", email, owner: true };
  const added = await getAdminEmails();
  return added.includes(email) ? { status: "ok", email, owner: false } : { status: "forbidden", email };
}
