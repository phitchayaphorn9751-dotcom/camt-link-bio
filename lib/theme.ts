import type { CSSProperties } from "react";
import type { Theme } from "./types";

export function themeBackground(t: Theme): string {
  const base = `linear-gradient(165deg, ${t.bg1}, ${t.bg2})`;
  if (!t.mesh) return base;
  const a = t.accent ?? t.button;
  return `radial-gradient(60% 45% at 12% 6%, ${a}66, transparent 70%), radial-gradient(55% 40% at 100% 45%, ${a}40, transparent 70%), ${base}`;
}

/** สไตล์ปุ่มตามธีม ใช้ร่วมกันระหว่างหน้าจริงและตัวอย่างธีม */
export function buttonCss(t: Theme, featured = false): { className: string; style: CSSProperties } {
  const gold = "#C9A227";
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
