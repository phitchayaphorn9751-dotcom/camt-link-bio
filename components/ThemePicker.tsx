"use client";
import { buttonCss, themeBackground } from "@/lib/theme";
import { ButtonStyle, PRESETS, Theme } from "@/lib/types";

const STYLES: [ButtonStyle, string][] = [
  ["solid", "ทึบ"],
  ["glass", "กระจกใส"],
  ["outline", "เส้นขอบ"],
  ["hard", "ขอบหนา"],
];

const PERSONAL = ["nameSize", "bioSize", "linkSize", "font", "spacing", "logo"] as const;
const core = (t: Theme) => JSON.stringify({ ...t, ...Object.fromEntries(PERSONAL.map((k) => [k, undefined])) });
const keep = (t: Theme) => Object.fromEntries(PERSONAL.map((k) => [k, t[k]])) as Partial<Theme>;
const same = (a: Theme, b: Theme) => core(a) === core(b);

/** ตัวอย่างหน้าเว็บขนาดย่อ วาดจากธีมจริง */
function Mini({ t }: { t: Theme }) {
  return (
    <div className="flex h-full flex-col items-center gap-1.5 px-3 pt-4" style={{ background: themeBackground(t) }}>
      <div className={`h-6 w-6 rounded-full ${t.avatarWhite ? "bg-white shadow" : "bg-white/25"}`} />
      <div className="h-1.5 w-12 rounded-full opacity-70" style={{ background: t.text }} />
      <div className="mt-1 flex w-full flex-col gap-1.5">
        {[0, 1, 2].map((i) => {
          const c = buttonCss(t);
          return <div key={i} className={`h-4 w-full ${c.className}`} style={{ ...c.style, boxShadow: t.style === "hard" ? `2px 2px 0 ${t.text}` : undefined }} />;
        })}
      </div>
    </div>
  );
}

export default function ThemePicker({ theme, onChange }: { theme: Theme; onChange: (t: Theme) => void }) {
  const set = (p: Partial<Theme>) => onChange({ ...theme, ...p });
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-4 gap-2.5 max-sm:grid-cols-2">
        {Object.entries(PRESETS).map(([name, t]) => {
          const on = same(theme, t);
          return (
            <button key={name} onClick={() => onChange({ ...t, ...keep(theme) })} aria-pressed={on}
              className={`overflow-hidden rounded-2xl bg-white text-center text-xs shadow-sm transition active:scale-95 ${on ? "ring-2 ring-plum" : "ring-1 ring-line"}`}>
              <div className="h-32 overflow-hidden"><Mini t={t} /></div>
              <div className={`py-2 font-medium ${on ? "text-plum" : "text-muted"}`}>{name}</div>
            </button>
          );
        })}
      </div>

      <details className="rounded-2xl border border-line px-4 py-3 text-sm">
        <summary className="cursor-pointer text-muted select-none">ปรับแต่งเอง (สี และรูปแบบปุ่ม)</summary>
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {([["bg1", "พื้นหลัง (เริ่ม)"], ["bg2", "พื้นหลัง (จบ)"], ["text", "สีตัวอักษร"], ["button", "สีปุ่ม"], ["buttonText", "สีตัวอักษรปุ่ม"]] as const).map(([k, label]) => (
              <label key={k} className="flex items-center gap-2">
                <input type="color" value={theme[k]} onChange={(e) => set({ [k]: e.target.value })} className="h-10 w-10 cursor-pointer rounded border border-line" />
                {label}
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {STYLES.map(([s, label]) => (
              <button key={s} onClick={() => set({ style: s })}
                className={`h-10 rounded-xl border px-4 ${theme.style === s ? "border-plum bg-plum text-white" : "border-line"}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {([["mesh", "พื้นหลังแสงฟุ้ง"], ["uppercase", "ตัวพิมพ์ใหญ่บนปุ่ม"], ["avatarWhite", "โลโก้พื้นขาว"]] as const).map(([k, label]) => (
              <button key={k} onClick={() => set({ [k]: !theme[k] })}
                className={`h-10 rounded-xl border px-4 ${theme[k] ? "border-plum bg-plum text-white" : "border-line"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </details>
    </div>
  );
}
