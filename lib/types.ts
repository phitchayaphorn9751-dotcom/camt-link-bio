export type LinkItem = { id: string; title: string; url: string; active: boolean };
export type Social = { id: string; platform: string; url: string };
export type Profile = { name: string; bio: string; avatar: string };
export type Theme = {
  bg1: string;
  bg2: string;
  text: string;
  button: string;
  buttonText: string;
  style: "solid" | "outline";
};
export type SiteData = {
  profile: Profile;
  theme: Theme;
  links: LinkItem[];
  socials: Social[];
};
export type Clicks = Record<string, number>;

export const PRESETS: Record<string, Theme> = {
  "CAMT ม่วง": { bg1: "#2C1842", bg2: "#6B4A8C", text: "#FFFFFF", button: "#FFFFFF", buttonText: "#2C1842", style: "solid" },
  "CAMT ทอง": { bg1: "#4A2A6B", bg2: "#2C1842", text: "#FFFFFF", button: "#C9A227", buttonText: "#2C1842", style: "solid" },
  "ขาวสะอาด": { bg1: "#F4F2F7", bg2: "#FFFFFF", text: "#241B2E", button: "#4A2A6B", buttonText: "#FFFFFF", style: "solid" },
  "เส้นขอบ": { bg1: "#2C1842", bg2: "#4A2A6B", text: "#FFFFFF", button: "#E4C766", buttonText: "#FFFFFF", style: "outline" },
};

export const DEFAULT_SITE: SiteData = {
  profile: {
    name: "CAMT CMU",
    bio: "วิทยาลัยศิลปะ สื่อ และเทคโนโลยี มหาวิทยาลัยเชียงใหม่",
    avatar: "/logo.png",
  },
  theme: PRESETS["CAMT ม่วง"],
  links: [
    { id: "l1", title: "เว็บไซต์ CAMT", url: "https://www.camt.cmu.ac.th", active: true },
  ],
  socials: [],
};
