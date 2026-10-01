"use client";
import { createBrowserClient } from "@supabase/ssr";
import { FaGoogle } from "react-icons/fa6";

export default function GoogleButton() {
  const go = async () => {
    const sb = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
    await sb.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });
  };
  return (
    <button
      onClick={go}
      className="flex w-full items-center justify-center gap-3 rounded-xl bg-plum px-5 py-3 font-medium text-white transition hover:bg-plum-deep"
    >
      <FaGoogle /> เข้าสู่ระบบด้วย Google
    </button>
  );
}
