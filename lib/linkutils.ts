import type { LinkItem } from "./types";

/** วันที่ตามเวลาไทย (YYYY-MM-DD) ใช้เป็นกุญแจสถิติรายวัน */
export const bkkDay = (offsetDays = 0) =>
  new Date(Date.now() + 7 * 3600e3 + offsetDays * 86400e3).toISOString().slice(0, 10);

const toMs = (s?: string) => (s ? new Date(`${s}:00+07:00`).getTime() : NaN);

export type Schedule = "live" | "pending" | "expired";
export function scheduleStatus(l: LinkItem, now = Date.now()): Schedule {
  const a = toMs(l.startAt);
  const b = toMs(l.endAt);
  if (!Number.isNaN(a) && now < a) return "pending";
  if (!Number.isNaN(b) && now > b) return "expired";
  return "live";
}
export const isLive = (l: LinkItem, now = Date.now()) => l.active && scheduleStatus(l, now) === "live";

export type Embed = { src: string; ratio?: string; height?: number };

/** แปลงลิงก์ YouTube / Spotify / Google Maps เป็น URL สำหรับฝัง (รับเฉพาะโดเมนที่อนุญาต) */
export function embedSrc(raw: string): Embed | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;
  const h = u.hostname.replace(/^(www|m)\./, "");

  if (h === "youtu.be" || h === "youtube.com") {
    const list = u.searchParams.get("list");
    let id = h === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v") ?? "";
    const m = u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/);
    if (m) id = m[1];
    if (/^[\w-]{6,20}$/.test(id)) return { src: `https://www.youtube-nocookie.com/embed/${id}`, ratio: "16 / 9" };
    if (list && /^[\w-]+$/.test(list)) return { src: `https://www.youtube-nocookie.com/embed/videoseries?list=${list}`, ratio: "16 / 9" };
    return null;
  }
  if (h === "open.spotify.com") {
    const m = u.pathname.match(/^\/(?:intl-[a-z]+\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/);
    if (!m) return null;
    return { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, height: m[1] === "track" || m[1] === "episode" ? 152 : 352 };
  }
  if ((h === "google.com" || h === "maps.google.com") && u.pathname.startsWith("/maps")) {
    if (u.pathname.startsWith("/maps/embed")) return { src: u.toString(), ratio: "4 / 3" };
    const q = u.searchParams.get("q") ?? u.searchParams.get("query");
    if (q) return { src: `https://maps.google.com/maps?q=${encodeURIComponent(q)}&output=embed`, ratio: "4 / 3" };
  }
  return null;
}
