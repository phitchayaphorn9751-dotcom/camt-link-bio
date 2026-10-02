export type LinkType = "link" | "header" | "embed";
export type LinkItem = {
  id: string;
  type: LinkType;
  title: string;
  url: string;
  active: boolean;
  /** เวลาเริ่ม/สิ้นสุดแสดงผล รูปแบบ "YYYY-MM-DDTHH:mm" (เวลาไทย) */
  startAt?: string;
  endAt?: string;
  /** ปักหมุดไว้บนสุดและเน้นสี */
  featured?: boolean;
  /** รูปเล็กหน้าปุ่ม (data URL หรือ https) */
  image?: string;
  /** ไอคอนแบรนด์หน้าปุ่ม (คีย์ของ PLATFORMS เช่น facebook) */
  icon?: string;
};
/** footer: undefined = ใช้ข้อความเริ่มต้น, "" = ซ่อน */
export type Profile = { name: string; bio: string; avatar: string; footer?: string };
export const DEFAULT_FOOTER = "CAMT · Chiang Mai University";
export type ButtonStyle = "solid" | "outline" | "glass" | "hard";
export type Theme = {
  bg1: string;
  bg2: string;
  text: string;
  button: string;
  buttonText: string;
  style: ButtonStyle;
  /** พื้นหลังแบบแสงฟุ้งหลายจุด ใช้สี accent */
  mesh?: boolean;
  accent?: string;
  /** ตัวพิมพ์ใหญ่ทั้งหมดบนปุ่ม */
  uppercase?: boolean;
  /** โลโก้อยู่ในวงกลมสีขาว */
  avatarWhite?: boolean;
  /** ขนาดตัวอักษรชื่อ / คำบรรยาย (px) */
  nameSize?: number;
  bioSize?: number;
  /** ขนาดตัวอักษรบนปุ่มลิงก์ (px) */
  linkSize?: number;
  /** ฟอนต์ทั้งหน้า (คีย์ใน FONT_OPTIONS) ถ้าไม่ระบุใช้ค่าเริ่มต้น */
  font?: string;
  /** ความสูง/ระยะห่างของปุ่ม */
  spacing?: "tight" | "normal" | "loose";
  /** ขนาดโลโก้ */
  logo?: "sm" | "md" | "lg";
  /** รูปพื้นหลัง (data URL ที่ย่อแล้ว) */
  bgImage?: string;
  /** ความทึบของชั้นสีธีมที่ทับรูป 0–85 (%) */
  bgDim?: number;
};
export const BG_DIM = { min: 0, max: 85, def: 45 };

/** ฟอนต์ที่ให้เลือก (รองรับภาษาไทยทั้งหมด) cssVar ตั้งค่าใน app/layout.tsx */
export const FONT_OPTIONS: Record<string, { label: string; cssVar: string }> = {
  anuphan: { label: "Anuphan", cssVar: "--font-anuphan" },
  prompt: { label: "Prompt", cssVar: "--font-prompt" },
  kanit: { label: "Kanit", cssVar: "--font-kanit" },
  notosans: { label: "Noto Sans Thai", cssVar: "--font-notosans" },
  mitr: { label: "Mitr", cssVar: "--font-mitr" },
  sarabun: { label: "Sarabun", cssVar: "--font-sarabun" },
};
export const SPACING = { tight: { gap: "gap-2.5", min: "min-h-[50px]", py: "py-2.5" }, normal: { gap: "gap-3.5", min: "min-h-[58px]", py: "py-3.5" }, loose: { gap: "gap-5", min: "min-h-[66px]", py: "py-4" } } as const;
export const LOGO_SIZE = { sm: "h-20 w-20", md: "h-28 w-28", lg: "h-36 w-36" } as const;
export const LINK_SIZE = { min: 13, max: 22, def: 16 };

export const NAME_SIZE = { min: 20, max: 44, def: 27 };
export const BIO_SIZE = { min: 12, max: 22, def: 15 };
/** ข้อมูลตัวอย่างเวลาแชร์ลิงก์ (LINE / Facebook / Google) */
export type Seo = { title?: string; description?: string; image?: string };
export type SiteData = {
  profile: Profile;
  theme: Theme;
  links: LinkItem[];
  seo?: Seo;
};
/** สถิติรายวัน: key = "view" หรือ id ของลิงก์ */
export type StatRow = { day: string; key: string; count: number };

export const PRESETS: Record<string, Theme> = {
  "แสงทอง": { bg1: "#FFD94F", bg2: "#F5802B", text: "#2B1D12", button: "#FFFFFF", buttonText: "#2B1D12", style: "solid", uppercase: true, avatarWhite: true },
  "ขาวส้ม": { bg1: "#FFFFFF", bg2: "#FFEBD2", text: "#2B1D12", button: "#F26B1D", buttonText: "#FFFFFF", style: "solid", mesh: true, accent: "#FFB84D", avatarWhite: true },
  "ส้มกระจก": { bg1: "#FF9A3D", bg2: "#E8560C", text: "#FFFFFF", button: "#FFFFFF", buttonText: "#FFFFFF", style: "glass", mesh: true, accent: "#FFE066", avatarWhite: true },
  "เหลืองสดใส": { bg1: "#FFE45E", bg2: "#FFC21A", text: "#2B1D12", button: "#FFFFFF", buttonText: "#2B1D12", style: "hard", avatarWhite: true },
  "ครีมคลาสสิก": { bg1: "#FFF6E5", bg2: "#FFE3B8", text: "#2B1D12", button: "#FFFFFF", buttonText: "#2B1D12", style: "hard", avatarWhite: true },
  "ขาวเส้นส้ม": { bg1: "#FFFFFF", bg2: "#FFF8EE", text: "#2B1D12", button: "#F26B1D", buttonText: "#C2410C", style: "outline", avatarWhite: true },
  "พระอาทิตย์ตก": { bg1: "#FFD166", bg2: "#E8560C", text: "#FFFFFF", button: "#FFFFFF", buttonText: "#7A2E05", style: "solid", mesh: true, accent: "#FFF1B8", avatarWhite: true },
  "ค่ำคืนส้ม": { bg1: "#1F1209", bg2: "#4A2208", text: "#FFF1DC", button: "#FF8A1F", buttonText: "#1F1209", style: "solid", mesh: true, accent: "#F5B800" },
};

export const DEFAULT_SITE: SiteData = {
  profile: {
    name: "CAMT CMU",
    bio: "วิทยาลัยศิลปะ สื่อ และเทคโนโลยี มหาวิทยาลัยเชียงใหม่",
    avatar: "/logo.png",
  },
  theme: PRESETS["แสงทอง"],
  links: [{ id: "l1", type: "link", title: "เว็บไซต์ CAMT", url: "https://www.camt.cmu.ac.th", active: true }],
};
