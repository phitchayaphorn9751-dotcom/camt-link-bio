import { FaChevronRight } from "react-icons/fa6";
import { isLive } from "@/lib/linkutils";
import { bgVersion, buttonCss, themeBackground } from "@/lib/theme";
import { BIO_SIZE, DEFAULT_FOOTER, FONT_OPTIONS, LINK_SIZE, LOGO_SIZE, NAME_SIZE, SPACING, type SiteData } from "@/lib/types";
import { BRAND, PLATFORMS, SocialIcon } from "./SocialIcon";

/** หน้า Link Bio (มือถือเป็นหลัก): ใช้ทั้งหน้าสาธารณะและพรีวิวในหน้า admin */
export default function LinkPage({ data, preview = false }: { data: SiteData; preview?: boolean }) {
  const { profile, theme, links } = data;
  const shown = links.filter((l) => {
    if (!isLive(l)) return false;
    if (l.type === "header") return !!l.title;
    return !!l.title && !!l.url;
  });
  const ordered = shown;
  // รูปที่เก็บเป็น data URL ส่งเป็นไฟล์แยก (แคชได้) แทนการฝังใน HTML; พรีวิวในหน้า admin ใช้ data URL ตรง ๆ
  const avatarSrc = !preview && profile.avatar.startsWith("data:") ? `/avatar?v=${bgVersion(profile.avatar)}` : profile.avatar;
  const imgSrc = (l: { id: string; image?: string }) =>
    !preview && l.image?.startsWith("data:") ? `/li/${l.id}?v=${bgVersion(l.image)}` : l.image;
  const bgSrc = theme.bgImage ? (preview ? theme.bgImage : `/bg?v=${bgVersion(theme.bgImage)}`) : undefined;
  const sp = SPACING[theme.spacing ?? "normal"];
  const font = theme.font && FONT_OPTIONS[theme.font] ? `var(${FONT_OPTIONS[theme.font].cssVar}), ` : "";

  return (
    <div
      className={`relative isolate flex flex-col items-center overflow-hidden px-5 ${
        preview ? "min-h-full py-9" : "min-h-dvh pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]"
      }`}
      style={{ background: themeBackground(theme, bgSrc), color: theme.text, fontFamily: font ? `${font}sans-serif` : undefined }}
    >
      <div className={`flex w-full max-w-md flex-1 flex-col items-center ${preview ? "" : "ui-zoom"}`}>
        {profile.avatar && (
          <div className="animate-rise rounded-full p-1" style={{ background: theme.avatarWhite ? "transparent" : `linear-gradient(135deg, ${theme.button}, transparent 70%)` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={avatarSrc} alt="" className={`${LOGO_SIZE[theme.logo ?? "md"]} rounded-full object-contain p-2 ${theme.avatarWhite ? "bg-white shadow-lg" : "bg-white/10 backdrop-blur-sm"}`} />
          </div>
        )}
        <h1 className="font-display animate-rise mt-5 text-center leading-tight font-bold" style={{ animationDelay: "60ms", fontSize: theme.nameSize ?? NAME_SIZE.def, fontFamily: font ? "inherit" : undefined }}>
          {profile.name}
        </h1>
        {profile.bio && (
          <p className="animate-rise mt-2 max-w-xs text-center leading-relaxed opacity-80" style={{ animationDelay: "110ms", fontSize: theme.bioSize ?? BIO_SIZE.def }}>
            {profile.bio}
          </p>
        )}

        <div className={`mt-8 flex w-full flex-col ${sp.gap}`}>
          {ordered.map((l, i) => {
            const delay = { animationDelay: `${Math.min(140 + i * 40, 440)}ms` };
            if (l.type === "header") {
              return (
                <h2 key={l.id} className="animate-rise mt-3 text-center text-sm font-semibold tracking-wide uppercase opacity-80" style={delay}>
                  {l.title}
                </h2>
              );
            }
            const css = buttonCss(theme);
            return (
              <a
                key={l.id}
                href={preview ? undefined : `/go/${l.id}`}
                rel="noopener noreferrer"
                className={`animate-rise group relative flex ${sp.min} ${sp.py} items-center justify-center pr-12 pl-14 text-center leading-snug font-medium transition active:scale-[0.97] ${css.className}`}
                style={{ ...delay, ...css.style, fontSize: theme.linkSize ?? LINK_SIZE.def }}
              >
                {l.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imgSrc(l)} alt="" loading="lazy" className="absolute left-2.5 h-10 w-10 rounded-xl object-cover" />
                ) : l.icon && PLATFORMS[l.icon] ? (
                  <span className="absolute left-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-2xl shadow-sm" style={{ color: BRAND[l.icon] }}>
                    <SocialIcon platform={l.icon} />
                  </span>
                ) : null}
                <span className={theme.uppercase ? "uppercase tracking-wide" : ""}>{l.title}</span>
                <FaChevronRight className="absolute right-5 text-xs opacity-50 transition group-active:translate-x-0.5" />
              </a>
            );
          })}
          {ordered.length === 0 && <p className="text-center text-sm opacity-60">ยังไม่มีลิงก์</p>}
        </div>
      </div>
      {(profile.footer ?? DEFAULT_FOOTER) && (
        <p className={`mt-12 text-xs tracking-wide opacity-50 ${preview ? "" : "ui-zoom"}`}>{profile.footer ?? DEFAULT_FOOTER}</p>
      )}
    </div>
  );
}
