import { redirect } from "next/navigation";
import AdminApp from "@/components/AdminApp";
import { getAdmin } from "@/lib/auth";
import { getClicks, getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin · CAMT Link Bio", robots: { index: false } };

export default async function AdminPage() {
  const a = await getAdmin();
  if (a.status !== "ok") redirect("/admin/login");
  const [site, clicks] = await Promise.all([getSite(), getClicks()]);
  return <AdminApp initial={site} clicks={clicks} email={a.email} dev={!!a.dev} />;
}
