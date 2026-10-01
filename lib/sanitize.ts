import { LinkItem, Profile, SiteData, Social, Theme, DEFAULT_SITE } from "./types";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const color = (v: unknown, fb: string) =>
  typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fb;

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
      avatar: avatar.startsWith("data:image/") || avatar.startsWith("/") || /^https?:\/\//.test(avatar) ? avatar : "",
    },
    theme: {
      bg1: color(t.bg1, d.bg1),
      bg2: color(t.bg2, d.bg2),
      text: color(t.text, d.text),
      button: color(t.button, d.button),
      buttonText: color(t.buttonText, d.buttonText),
      style: t.style === "outline" ? "outline" : "solid",
    },
    links: (Array.isArray(i.links) ? i.links : []).slice(0, 200).map(
      (l: Partial<LinkItem>): LinkItem => ({
        id: str(l.id, 40) || crypto.randomUUID(),
        title: str(l.title, 100),
        url: safeUrl(str(l.url, 2000)),
        active: l.active !== false,
      }),
    ),
    socials: (Array.isArray(i.socials) ? i.socials : []).slice(0, 30).map(
      (s: Partial<Social>): Social => ({
        id: str(s.id, 40) || crypto.randomUUID(),
        platform: str(s.platform, 20),
        url: safeUrl(str(s.url, 2000)),
      }),
    ),
  };
}
