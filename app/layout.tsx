import type { Metadata } from "next";
import { Anuphan, Bai_Jamjuree } from "next/font/google";
import "./globals.css";

const anuphan = Anuphan({ subsets: ["thai", "latin"], variable: "--font-anuphan" });
const bai = Bai_Jamjuree({ subsets: ["thai", "latin"], weight: ["600", "700"], variable: "--font-bai" });

export const metadata: Metadata = {
  title: "CAMT CMU · Link Bio",
  description: "ลิงก์ทั้งหมดของวิทยาลัยศิลปะ สื่อ และเทคโนโลยี มหาวิทยาลัยเชียงใหม่",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${anuphan.variable} ${bai.variable}`}>
      <body>{children}</body>
    </html>
  );
}
