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
export type Profile = { name: string; bio: string; avatar: string };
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
};
export type SiteData = {
  profile: Profile;
  theme: Theme;
  links: LinkItem[];
};
/** สถิติรายวัน: key = "view" หรือ id ของลิงก์ */
export type StatRow = { day: string; key: string; count: number };

export const PRESETS: Record<string, Theme> = {
  "ม่วงทอง CAMT": { bg1: "#2C1842", bg2: "#6B4A8C", text: "#FFFFFF", button: "#FFFFFF", buttonText: "#2C1842", style: "solid", mesh: true, accent: "#C9A227" },
  "แสงทอง": { bg1: "#FFD94F", bg2: "#F5802B", text: "#2B2B2B", button: "#FFFFFF", buttonText: "#2B2B2B", style: "solid", uppercase: true, avatarWhite: true },
  "กระจกใส": { bg1: "#1B1033", bg2: "#4A2A6B", text: "#FFFFFF", button: "#FFFFFF", buttonText: "#FFFFFF", style: "glass", mesh: true, accent: "#C0567E" },
  "ครีมคลาสสิก": { bg1: "#FFF6E5", bg2: "#FFE3B8", text: "#241B2E", button: "#FFFFFF", buttonText: "#241B2E", style: "hard", avatarWhite: true },
  "ลาเวนเดอร์": { bg1: "#F4F2F7", bg2: "#E4DAF5", text: "#2C1842", button: "#4A2A6B", buttonText: "#FFFFFF", style: "solid", mesh: true, accent: "#C9B3F0" },
  "มิดไนท์ทอง": { bg1: "#0F0A1A", bg2: "#2C1842", text: "#F4E9C8", button: "#C9A227", buttonText: "#1B1033", style: "solid" },
  "ทะเลสาบ": { bg1: "#0E3B43", bg2: "#1E8E84", text: "#FFFFFF", button: "#FFFFFF", buttonText: "#0E3B43", style: "solid", mesh: true, accent: "#E4C766" },
  "เส้นทอง": { bg1: "#2C1842", bg2: "#4A2A6B", text: "#FFFFFF", button: "#E4C766", buttonText: "#FFFFFF", style: "outline" },
};

export const DEFAULT_SITE: SiteData = {
  profile: {
    name: "CAMT CMU",
    bio: "วิทยาลัยศิลปะ สื่อ และเทคโนโลยี มหาวิทยาลัยเชียงใหม่",
    avatar: "/logo.png",
  },
  theme: PRESETS["ม่วงทอง CAMT"],
  links: [{ id: "l1", type: "link", title: "เว็บไซต์ CAMT", url: "https://www.camt.cmu.ac.th", active: true }],
};
