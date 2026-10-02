import { BG_DIM, BIO_SIZE, ButtonStyle, FONT_OPTIONS, LINK_SIZE, LinkItem, NAME_SIZE, LinkType, Profile, SiteData, Theme, DEFAULT_SITE } from "./types";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const color = (v: unknown, fb: string) =>
  typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fb;

const clamp = (v: unknown, min: number, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : undefined;

const dt = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) ? v : undefined);

export function safeUrl(raw: string): string {
  const u = raw.trim();
  if (!u) return "";
  if (/^(https?:|mailto:|tel:|line:)/i.test(u)) return u;
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return ""; // scheme อื่น เช่น javascript:
  return `https://${u}`;
}

export function sanitizeSite(input: unknown): SiteData {
  const i = (input ?? {}) as Record<string, any>;
  const p = (i.profile ?? {}) as Partial<Profile>;
  const t = (i.theme ?? {}) as Partial<Theme>;
  const d = DEFAULT_SITE.theme;
  const avatar = str(p.avatar, 400_000);
  return {
    profile: {
      name: str(p.name, 80),
      bio: str(p.bio, 300),
      footer: typeof p.footer === "string" ? str(p.footer, 80) : undefined,
      avatar: avatar.startsWith("data:image/") || avatar.startsWith("/") || /^https?:\/\//.test(avatar) ? avatar : "",
    },
    theme: {
      bg1: color(t.bg1, d.bg1),
      bg2: color(t.bg2, d.bg2),
      text: color(t.text, d.text),
      button: color(t.button, d.button),
      buttonText: color(t.buttonText, d.buttonText),
      style: (["solid", "outline", "glass", "hard"].includes(t.style as string) ? t.style : "solid") as ButtonStyle,
      mesh: t.mesh === true,
      nameSize: clamp(t.nameSize, NAME_SIZE.min, NAME_SIZE.max),
      bioSize: clamp(t.bioSize, BIO_SIZE.min, BIO_SIZE.max),
      linkSize: clamp(t.linkSize, LINK_SIZE.min, LINK_SIZE.max),
      font: typeof t.font === "string" && t.font in FONT_OPTIONS ? t.font : undefined,
      spacing: t.spacing === "tight" || t.spacing === "loose" ? t.spacing : undefined,
      logo: t.logo === "sm" || t.logo === "lg" ? t.logo : undefined,
      bgImage: /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(str(t.bgImage, 650_000)) ? str(t.bgImage, 650_000) : undefined,
      bgDim: clamp(t.bgDim, BG_DIM.min, BG_DIM.max),
      accent: typeof t.accent === "string" && /^#[0-9a-fA-F]{6}$/.test(t.accent) ? t.accent : undefined,
      uppercase: t.uppercase === true,
      avatarWhite: t.avatarWhite === true,
    },
    seo: {
      title: str(i.seo?.title, 80) || undefined,
      description: str(i.seo?.description, 200) || undefined,
      image: /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(str(i.seo?.image, 400_000)) ? str(i.seo?.image, 400_000) : undefined,
    },
    links: (Array.isArray(i.links) ? i.links : []).slice(0, 200).map((l: Partial<LinkItem>): LinkItem => {
      const type: LinkType = l.type === "header" || l.type === "embed" ? l.type : "link";
      const img = str(l.image, 60_000);
      return {
        id: str(l.id, 40) || crypto.randomUUID(),
        type,
        title: str(l.title, 100),
        url: type === "header" ? "" : safeUrl(str(l.url, 2000)),
        active: l.active !== false,
        startAt: dt(l.startAt),
        endAt: dt(l.endAt),
        featured: type === "link" && l.featured === true,
        icon: type === "link" && /^[a-z]{1,20}$/.test(str(l.icon, 20)) ? str(l.icon, 20) : undefined,
        image: type === "link" && (img.startsWith("data:image/") || /^https:\/\//.test(img)) ? img : undefined,
      };
    }),
  };
}
