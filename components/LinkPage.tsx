import type { SiteData } from "@/lib/types";
import { PLATFORMS, SocialIcon } from "./SocialIcon";

/** หน้า Link Bio: ใช้ทั้งหน้าสาธารณะและพรีวิวในหน้า admin */
export default function LinkPage({ data, preview = false }: { data: SiteData; preview?: boolean }) {
  const { profile, theme, links, socials } = data;
  const visible = links.filter((l) => l.active && l.title && l.url);
  const socialsOk = socials.filter((s) => s.url);
  const outline = theme.style === "outline";

  return (
    <div
      className="flex min-h-full flex-col items-center px-5 py-10"
      style={{ background: `linear-gradient(160deg, ${theme.bg1}, ${theme.bg2})`, color: theme.text }}
    >
      <div className="flex w-full max-w-md flex-1 flex-col items-center">
        {profile.avatar && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.avatar} alt="" className="h-24 w-24 rounded-full object-contain drop-shadow-lg" />
        )}
        <h1 className="font-display mt-4 text-center text-2xl font-bold">{profile.name}</h1>
        {profile.bio && <p className="mt-1.5 text-center text-sm opacity-80">{profile.bio}</p>}

        {socialsOk.length > 0 && (
          <div className="mt-5 flex flex-wrap justify-center gap-4">
            {socialsOk.map((s) => (
              <a
                key={s.id}
                href={preview ? undefined : s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={PLATFORMS[s.platform]?.label ?? s.platform}
                className="text-2xl opacity-90 transition hover:scale-110 hover:opacity-100"
              >
                <SocialIcon platform={s.platform} />
              </a>
            ))}
          </div>
        )}

        <div className="mt-7 flex w-full flex-col gap-3">
          {visible.map((l) => (
            <a
              key={l.id}
              href={preview ? undefined : `/go/${l.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full px-5 py-3.5 text-center text-[15px] font-medium shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
              style={
                outline
                  ? { border: `2px solid ${theme.button}`, color: theme.buttonText }
                  : { background: theme.button, color: theme.buttonText }
              }
            >
              {l.title}
            </a>
          ))}
          {visible.length === 0 && <p className="text-center text-sm opacity-60">ยังไม่มีลิงก์</p>}
        </div>
      </div>
      <p className="mt-10 text-xs opacity-50">CAMT · Chiang Mai University</p>
    </div>
  );
}
