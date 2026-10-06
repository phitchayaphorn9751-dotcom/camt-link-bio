"use client";
import { useEffect } from "react";

/** งานฝั่งผู้เข้าชมที่ทำหลังหน้าโหลดเสร็จ (เพื่อให้ตัวหน้าเป็นหน้าสำเร็จรูปได้) */
export default function PageEffects() {
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const code = q.get("code");
    const err = q.get("error_description");
    // ถ้า Supabase ส่งผลล็อกอินกลับมาที่หน้าแรก ให้ส่งต่อไปประมวลผลที่ถูกต้อง
    if (code) return void location.replace(`/auth/callback?code=${encodeURIComponent(code)}`);
    if (err) return void location.replace(`/admin/login?error=${encodeURIComponent(err)}`);

    // นับยอดเข้าชม 1 ครั้งต่อการเปิดแท็บ (รีเฟรชไม่นับซ้ำ)
    try {
      if (sessionStorage.getItem("v")) return;
      sessionStorage.setItem("v", "1");
    } catch {
      /* ไม่มี sessionStorage ก็นับตามปกติ */
    }
    if (!navigator.sendBeacon?.("/api/hit")) fetch("/api/hit", { method: "POST", keepalive: true }).catch(() => {});
  }, []);
  return null;
}
