import type { CSSProperties } from "react";
import { BG_DIM, type Theme } from "./types";

/** รหัสสั้น ๆ ของรูป ใช้ต่อท้าย URL เพื่อให้แคชอัปเดตเมื่อเปลี่ยนรูป */
export function bgVersion(img: string): string {
  let h = 0;
  for (let i = 0; i < img.length; i += 97) h = (h * 31 + img.charCodeAt(i)) | 0;
  return `${img.length.toString(36)}${(h >>> 0).toString(36)}`;
}

const alpha = (hex: string, pct: number) =>
  hex + Math.round((Math.min(100, Math.max(0, pct)) / 100) * 255).toString(16).padStart(2, "0");

/** imageSrc: URL ที่ใช้โหลดรูป (หน้าจริงใช้ /bg, พรีวิวใช้ data URL) */
export function themeBackground(t: Theme, imageSrc?: string): string {
  const base = `linear-gradient(165deg, ${t.bg1}, ${t.bg2})`;
  if (imageSrc) {
    const d = t.bgDim ?? BG_DIM.def;
    return `linear-gradient(165deg, ${alpha(t.bg1, d)}, ${alpha(t.bg2, d)}), url("${imageSrc}") center / cover no-repeat, ${t.bg1}`;
  }
  if (!t.mesh) return base;
  const a = t.accent ?? t.button;
  return `radial-gradient(60% 45% at 12% 6%, ${a}66, transparent 70%), radial-gradient(55% 40% at 100% 45%, ${a}40, transparent 70%), ${base}`;
}

/** สไตล์ปุ่มตามธีม ใช้ร่วมกันระหว่างหน้าจริงและตัวอย่างธีม */
export function buttonCss(t: Theme, featured = false): { className: string; style: CSSProperties } {
  const gold = "#F5B800";
  switch (t.style) {
    case "outline":
      return {
        className: "rounded-2xl",
        style: { border: `2px solid ${t.button}`, color: t.buttonText, ...(featured ? { boxShadow: `0 0 0 3px ${gold}99` } : null) },
      };
    case "glass":
      return {
        className: "rounded-2xl backdrop-blur-md",
        style: {
          background: "rgba(255,255,255,0.14)",
          border: `1px solid ${featured ? gold : "rgba(255,255,255,0.32)"}`,
          color: t.buttonText,
          boxShadow: featured ? `0 0 0 3px ${gold}66, 0 10px 24px -8px ${gold}` : "0 8px 24px -10px rgba(0,0,0,0.45)",
        },
      };
    case "hard":
      return {
        className: "rounded-xl",
        style: {
          background: t.button,
          color: t.buttonText,
          border: `2px solid ${t.text}`,
          boxShadow: `4px 4px 0 ${featured ? gold : t.text}`,
        },
      };
    default:
      return {
        className: "rounded-2xl",
        style: {
          background: t.button,
          color: t.buttonText,
          boxShadow: featured ? `0 0 0 3px ${gold}99, 0 10px 24px -8px ${gold}` : "0 10px 20px -10px rgba(0,0,0,0.35)",
        },
      };
  }
}
