import { FaChevronRight, FaStar } from "react-icons/fa6";
import { embedSrc, isLive } from "@/lib/linkutils";
import type { LinkItem, SiteData } from "@/lib/types";
import { BRAND, PLATFORMS, SocialIcon } from "./SocialIcon";

/** หน้า Link Bio (มือถือเป็นหลัก): ใช้ทั้งหน้าสาธารณะและพรีวิวในหน้า admin */
export default function LinkPage({ data, preview = false }: { data: SiteData; preview?: boolean }) {
  const { profile, theme, links, socials } = data;
  const now = Date.now();
  const shown = links.filter((l) => {
    if (!isLive(l, now)) return false;
    if (l.type === "header") return !!l.title;
    if (l.type === "embed") return !!embedSrc(l.url);
    return !!l.title && !!l.url;
  });
  // ลิงก์ที่ปักหมุดขึ้นไปอยู่บนสุด (คงลำดับเดิมในกลุ่มเดียวกัน)
  const pinned = (l: LinkItem) => l.type === "link" && l.featured;
  const ordered = [...shown.filter(pinned), ...shown.filter((l) => !pinned(l))];
  const socialsOk = socials.filter((s) => s.url);
  const outline = theme.style === "outline";

  return (
    <div
      className={`relative isolate flex flex-col items-center overflow-hidden px-5 ${
        preview ? "min-h-full py-9" : "min-h-dvh pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]"
      }`}
      style={{ background: `linear-gradient(165deg, ${theme.bg1}, ${theme.bg2})`, color: theme.text }}
    >
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-20 -z-10 h-72 w-72 rounded-full opacity-25 blur-3xl" style={{ background: theme.button }} />
      <div aria-hidden className="pointer-events-none absolute top-1/2 -left-28 -z-10 h-64 w-64 rounded-full opacity-15 blur-3xl" style={{ background: theme.button }} />

      <div className="flex w-full max-w-md flex-1 flex-col items-center">
        {profile.avatar && (
          <div className="animate-rise rounded-full p-1" style={{ background: theme.avatarWhite ? "transparent" : `linear-gradient(135deg, ${theme.button}, transparent 70%)` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={profile.avatar} alt="" className={`h-28 w-28 rounded-full object-contain p-2 ${theme.avatarWhite ? "bg-white shadow-lg" : "bg-white/10 backdrop-blur-sm"}`} />
          </div>
        )}
        <h1 className="font-display animate-rise mt-5 text-center text-[1.7rem] leading-tight font-bold" style={{ animationDelay: "60ms" }}>
          {profile.name}
        </h1>
        {profile.bio && (
          <p className="animate-rise mt-2 max-w-xs text-center text-[15px] leading-relaxed opacity-80" style={{ animationDelay: "110ms" }}>
            {profile.bio}
          </p>
        )}

        {socialsOk.length > 0 && (
          <div className="animate-rise mt-6 flex flex-wrap justify-center gap-3" style={{ animationDelay: "160ms" }}>
            {socialsOk.map((s) => (
              <a
                key={s.id}
                href={preview ? undefined : s.url}
                rel="noopener noreferrer"
                aria-label={PLATFORMS[s.platform]?.label ?? s.platform}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-xl ring-1 ring-white/20 backdrop-blur-sm transition active:scale-90"
                style={outline || theme.text !== "#FFFFFF" ? { background: "transparent", boxShadow: `inset 0 0 0 1.5px ${theme.text}40` } : undefined}
              >
                <SocialIcon platform={s.platform} />
              </a>
            ))}
          </div>
        )}

        <div className="mt-8 flex w-full flex-col gap-3.5">
          {ordered.map((l, i) => {
            const delay = { animationDelay: `${220 + i * 60}ms` };
            if (l.type === "header") {
              return (
                <h2 key={l.id} className="animate-rise mt-3 text-center text-sm font-semibold tracking-wide uppercase opacity-80" style={delay}>
                  {l.title}
                </h2>
              );
            }
            if (l.type === "embed") {
              const e = embedSrc(l.url)!;
              return (
                <div
                  key={l.id}
                  className="animate-rise w-full overflow-hidden rounded-2xl bg-black/20 shadow-lg shadow-black/15"
                  style={{ ...delay, aspectRatio: e.ratio, height: e.height }}
                >
                  <iframe
                    src={e.src}
                    title={l.title || "embed"}
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
                    className="h-full w-full border-0"
                  />
                </div>
              );
            }
            const star = l.featured;
            return (
              <a
                key={l.id}
                href={preview ? undefined : `/go/${l.id}`}
                rel="noopener noreferrer"
                className="animate-rise group relative flex min-h-[58px] items-center justify-center rounded-2xl py-3.5 pr-12 pl-14 text-center text-[16px] leading-snug font-medium shadow-lg shadow-black/15 transition active:scale-[0.97]"
                style={{
                  ...delay,
                  ...(outline
                    ? { border: `2px solid ${theme.button}`, color: theme.buttonText }
                    : { background: theme.button, color: theme.buttonText }),
                  ...(star ? { boxShadow: `0 0 0 3px #C9A22799, 0 10px 24px -8px #C9A227` } : null),
                }}
              >
                {l.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.image} alt="" className="absolute left-2.5 h-10 w-10 rounded-xl object-cover" />
                ) : l.icon && PLATFORMS[l.icon] ? (
                  <span className="absolute left-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-2xl shadow-sm" style={{ color: BRAND[l.icon] }}>
                    <SocialIcon platform={l.icon} />
                  </span>
                ) : star ? (
                  <FaStar className="absolute left-5 text-sm text-[#C9A227]" />
                ) : null}
                <span className={theme.uppercase ? "uppercase tracking-wide" : ""}>{l.title}</span>
                <FaChevronRight className="absolute right-5 text-xs opacity-50 transition group-active:translate-x-0.5" />
              </a>
            );
          })}
          {ordered.length === 0 && <p className="text-center text-sm opacity-60">ยังไม่มีลิงก์</p>}
        </div>
      </div>
      <p className="mt-12 text-xs tracking-wide opacity-50">CAMT · Chiang Mai University</p>
    </div>
  );
}
