import Image from "next/image";
import { redirect } from "next/navigation";
import GoogleButton from "@/components/GoogleButton";
import { getAdmin } from "@/lib/auth";
import { hasSupabase } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const a = await getAdmin();
  if (a.status === "ok") redirect("/admin");

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-plum-deep to-plum-soft p-5">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-2xl">
        <Image src="/logo.png" alt="CAMT" width={80} height={71} className="mx-auto" />
        <h1 className="font-display mt-4 text-xl font-bold text-plum-deep">Link Bio · Admin</h1>
        <p className="mt-1 mb-6 text-sm text-muted">สำหรับเจ้าหน้าที่ CAMT เท่านั้น</p>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-left text-sm text-red-700">
            เข้าสู่ระบบไม่สำเร็จ: {error}
            <br />กรุณากดปุ่มด้านล่างลองใหม่อีกครั้ง
          </p>
        )}

        {a.status === "forbidden" && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            บัญชี {a.email} ไม่มีสิทธิ์เข้าใช้งาน
            <form action="/auth/signout" method="post" className="mt-2">
              <button className="underline">ออกจากระบบแล้วลองบัญชีอื่น</button>
            </form>
          </p>
        )}

        {hasSupabase ? (
          <GoogleButton />
        ) : (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            ยังไม่ได้ตั้งค่า Supabase (ดูไฟล์ README)
          </p>
        )}
      </div>
    </main>
  );
}
