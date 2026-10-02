import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ให้ Vercel แพ็กฟอนต์/โลโก้ที่ route สร้างรูปตัวอย่าง (/og) อ่านผ่าน fs
  outputFileTracingIncludes: { "/og": ["./assets/fonts/**", "./public/logo.png"] },
};

export default nextConfig;
