import type { LinkItem } from "./types";

/** วันที่ตามเวลาไทย (YYYY-MM-DD) ใช้เป็นกุญแจสถิติรายวัน */
export const bkkDay = (offsetDays = 0) =>
  new Date(Date.now() + 7 * 3600e3 + offsetDays * 86400e3).toISOString().slice(0, 10);

/** แสดงบนหน้าเว็บเมื่อเปิดใช้งานอยู่ */
export const isLive = (l: LinkItem) => l.active;
