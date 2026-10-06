import { redirect } from "next/navigation";
import AdminApp from "@/components/AdminApp";
import { getAdmin } from "@/lib/auth";
import { getSiteFresh, getStats } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin · CAMT Link Bio", robots: { index: false } };

export default async function AdminPage() {
  // ตรวจสิทธิ์และดึงข้อมูลพร้อมกัน เพื่อลดเวลารอ (ถ้าไม่มีสิทธิ์ข้อมูลจะถูกทิ้ง)
  const [a, site, stats] = await Promise.all([getAdmin(), getSiteFresh(), getStats()]);
  if (a.status !== "ok") redirect("/admin/login");
  return <AdminApp initial={site} stats={stats} email={a.email} dev={!!a.dev} />;
}
