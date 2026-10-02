import type { Metadata } from "next";
import { Anuphan, Bai_Jamjuree, Kanit, Mitr, Noto_Sans_Thai, Prompt, Sarabun } from "next/font/google";
import "./globals.css";

const anuphan = Anuphan({ subsets: ["thai", "latin"], variable: "--font-anuphan" });
const bai = Bai_Jamjuree({ subsets: ["thai", "latin"], weight: ["600", "700"], variable: "--font-bai" });
// ฟอนต์ทางเลือก: ไม่ preload เพื่อให้หน้าแรกโหลดเร็ว (ดาวน์โหลดเฉพาะตัวที่ถูกใช้งานจริง)
const prompt = Prompt({ subsets: ["thai", "latin"], preload: false, display: "swap", weight: ["400", "500", "600", "700"], variable: "--font-prompt" });
const kanit = Kanit({ subsets: ["thai", "latin"], preload: false, display: "swap", weight: ["400", "500", "600", "700"], variable: "--font-kanit" });
const notosans = Noto_Sans_Thai({ subsets: ["thai", "latin"], preload: false, display: "swap", variable: "--font-notosans" });
const mitr = Mitr({ subsets: ["thai", "latin"], preload: false, display: "swap", weight: ["400", "500", "600"], variable: "--font-mitr" });
const sarabun = Sarabun({ subsets: ["thai", "latin"], preload: false, display: "swap", weight: ["400", "500", "600", "700"], variable: "--font-sarabun" });

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3100");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "CAMT CMU · Link Bio",
  description: "ลิงก์ทั้งหมดของวิทยาลัยศิลปะ สื่อ และเทคโนโลยี มหาวิทยาลัยเชียงใหม่",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={[anuphan, bai, prompt, kanit, notosans, mitr, sarabun].map((f) => f.variable).join(" ")}>
      <body>{children}</body>
    </html>
  );
}
