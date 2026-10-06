"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FaArrowUp, FaArrowDown, FaGripVertical, FaPlus, FaTrash, FaArrowUpRightFromSquare,
  FaLink, FaUser, FaEye, FaUserShield, FaXmark, FaChartColumn, FaStar, FaRegStar, FaHeading, FaCirclePlay,
} from "react-icons/fa6";
import type { IconType } from "react-icons";
import AdminsPanel from "./AdminsPanel";
import ConfirmDialog, { type ConfirmState } from "./ConfirmDialog";
import LinkPage from "./LinkPage";
import SharePanel from "./SharePanel";
import { BRAND, PLATFORMS, SocialIcon } from "./SocialIcon";
import StatsPanel from "./StatsPanel";
import ThemePicker from "./ThemePicker";
import { embedSrc, scheduleStatus } from "@/lib/linkutils";
import { BG_DIM, BIO_SIZE, DEFAULT_FOOTER, FONT_OPTIONS, LINK_SIZE, LinkItem, LinkType, NAME_SIZE, SiteData, StatRow, Theme } from "@/lib/types";

type Tab = "links" | "profile" | "stats" | "admins";
const TABS: { id: Tab; label: string; Icon: IconType }[] = [
  { id: "links", label: "ลิงก์", Icon: FaLink },
  { id: "profile", label: "โปรไฟล์และสไตล์", Icon: FaUser },
  { id: "stats", label: "สถิติ", Icon: FaChartColumn },
  { id: "admins", label: "ผู้ดูแล", Icon: FaUserShield },
];

const uid = () => crypto.randomUUID().slice(0, 8);
const input =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-base outline-none focus:border-plum-soft focus:ring-2 focus:ring-plum-soft/20 sm:text-sm";

function move<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length || from === to) return arr;
  const a = [...arr];
  a.splice(to, 0, a.splice(from, 1)[0]);
  return a;
}

/** ย่อรูปในเบราว์เซอร์ก่อนเก็บ (ไม่ต้องใช้ที่เก็บไฟล์แยก) */
function resizeImage(file: File, size: number, square: boolean, jpeg = false, maxChars = 0): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      if (square) {
        c.width = c.height = size;
        const s = Math.min(img.width, img.height);
        c.getContext("2d")!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
      } else {
        const k = Math.min(size / Math.max(img.width, img.height, 1), 1);
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      }
      if (!jpeg) return resolve(c.toDataURL("image/png"));
      let q = 0.82;
      let out = c.toDataURL("image/jpeg", q);
      while (maxChars && out.length > maxChars && q > 0.4) out = c.toDataURL("image/jpeg", (q -= 0.08));
      resolve(out);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/** ตัดรูปให้พอดีสัดส่วน w:h (ครอปตรงกลาง) แล้วบีบเป็น JPEG */
function resizeCover(file: File, w: number, h: number, maxChars: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const k = Math.max(w / img.width, h / img.height);
      const sw = w / k, sh = h / k;
      c.getContext("2d")!.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, w, h);
      let q = 0.85;
      let out = c.toDataURL("image/jpeg", q);
      while (out.length > maxChars && q > 0.4) out = c.toDataURL("image/jpeg", (q -= 0.08));
      resolve(out);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/** วาดการ์ดแชร์ 1200×630 ด้วยเบราว์เซอร์ (จัดวางภาษาไทยถูกต้อง) */
async function makeShareImage(d: SiteData): Promise<string> {
  const W = 1200, H = 630;
  const fam = getComputedStyle(document.body).fontFamily;
  await Promise.all([document.fonts.load(`700 84px ${fam}`, "กขคAa"), document.fonts.load(`400 38px ${fam}`, "กขคAa")]);
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, W * 0.45, H * 1.2);
  grad.addColorStop(0, d.theme.bg1); grad.addColorStop(1, d.theme.bg2);
  g.fillStyle = grad; g.fillRect(0, 0, W, H);

  const avatar = d.profile.avatar;
  if (avatar) {
    const img = await new Promise<HTMLImageElement | null>((res) => { const i = new window.Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = avatar; });
    if (img) {
      g.fillStyle = "#fff"; g.beginPath(); g.arc(W / 2, 175, 110, 0, Math.PI * 2); g.fill();
      const k = Math.min(160 / img.width, 160 / img.height);
      g.drawImage(img, W / 2 - (img.width * k) / 2, 175 - (img.height * k) / 2, img.width * k, img.height * k);
    }
  }
  g.fillStyle = d.theme.text; g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.font = `700 84px ${fam}`; g.fillText(d.profile.name, W / 2, 400, 1040);
  g.globalAlpha = 0.85; g.font = `400 38px ${fam}`;
  // ตัดบรรทัดตามคำ (ภาษาไทยไม่มีช่องว่าง ใช้ Intl.Segmenter ถ้ามี)
  const seg = typeof Intl !== "undefined" && "Segmenter" in Intl ? [...new Intl.Segmenter("th", { granularity: "word" }).segment(d.profile.bio)].map((x) => x.segment) : [...d.profile.bio];
  const lines: string[] = [];
  let cur = "";
  for (const w of seg) {
    if (g.measureText(cur + w).width > 980 && cur) { lines.push(cur.trim()); cur = w; } else cur += w;
  }
  if (cur.trim()) lines.push(cur.trim());
  lines.slice(0, 3).forEach((ln, i) => g.fillText(ln, W / 2, 468 + i * 56, 1040));

  let q = 0.88, out = c.toDataURL("image/jpeg", q);
  while (out.length > 380_000 && q > 0.4) out = c.toDataURL("image/jpeg", (q -= 0.08));
  return out;
}

const STATUS_LABEL = { live: "", pending: "รอเวลาแสดง", expired: "หมดเวลาแล้ว" } as const;

export default function AdminApp({
  initial, stats, email, dev,
}: { initial: SiteData; stats: StatRow[]; email: string; dev: boolean }) {
  const [data, setData] = useState<SiteData>(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [tab, setTab] = useState<Tab>("links");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const dragFrom = useRef<number | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState>(null);

  const notify = useCallback((ok: boolean, text: string) => {
    setMsg({ ok, text });
    setTimeout(() => setMsg(null), 3500);
  }, []);

  const dirty = useMemo(() => JSON.stringify(data) !== saved, [data, saved]);
  const patch = (p: Partial<SiteData>) => setData((d) => ({ ...d, ...p }));
  const clicksOf = useMemo(() => {
    const m: Record<string, number> = {};
    for (const r of stats) if (r.key !== "view") m[r.key] = (m[r.key] ?? 0) + r.count;
    return m;
  }, [stats]);

  // เตือนก่อนปิดหน้า/รีเฟรชถ้ายังมีการแก้ไขที่ไม่ได้บันทึก
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const askSave = () =>
    setConfirm({
      title: "บันทึกการเปลี่ยนแปลง?",
      body: "หน้าเว็บจริงจะอัปเดตทันที ผู้เข้าชมจะเห็นการเปลี่ยนแปลงนี้",
      ok: "บันทึก",
      run: save,
    });
  const askDelete = (i: number) => {
    const name = data.links[i].title || "รายการนี้";
    setConfirm({
      title: `ลบ "${name}" ?`,
      body: "รายการจะถูกลบออกจากหน้าเว็บเมื่อกดบันทึก ถ้ายังไม่บันทึกสามารถรีเฟรชหน้าเพื่อยกเลิกได้",
      ok: "ลบ",
      danger: true,
      run: () => patch({ links: data.links.filter((_, k) => k !== i) }),
    });
  };
  const setTheme = (p: Partial<Theme>) => patch({ theme: { ...data.theme, ...p } });

  const save = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/admin/data", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "บันทึกไม่สำเร็จ");
      setData(j.site);
      setSaved(JSON.stringify(j.site));
      setMsg({ ok: true, text: "บันทึกแล้ว" });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
      setTimeout(() => setMsg(null), 3500);
    }
  };

  const setLink = (i: number, p: Partial<LinkItem>) =>
    patch({ links: data.links.map((l, k) => (k === i ? { ...l, ...p } : l)) });
  const addItem = (type: LinkType) =>
    patch({ links: [{ id: uid(), type, title: "", url: "", active: true }, ...data.links] });

  const now = Date.now();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 flex items-center gap-2.5 border-b border-line bg-white/95 px-4 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur">
        <Image src="/logo.png" alt="CAMT" width={34} height={30} />
        <div className="min-w-0 leading-tight">
          <h1 className="font-display text-base font-bold text-plum-deep">Link Bio</h1>
          <p className="hidden truncate text-[11px] text-muted sm:block">{email}{dev && " · โหมดพัฒนา"}</p>
          {dirty && !msg && <p className="text-[11px] text-gold sm:hidden">ยังไม่ได้บันทึก</p>}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <a href="/" target="_blank" className="hidden items-center gap-1 text-sm text-plum hover:underline sm:flex">
            ดูหน้าเว็บ <FaArrowUpRightFromSquare className="text-xs" />
          </a>
          <button onClick={() => setShowPreview(true)} aria-label="พรีวิว" className="flex h-10 w-10 items-center justify-center rounded-xl border border-line text-plum active:scale-95 lg:hidden">
            <FaEye />
          </button>
          <button
            onClick={askSave}
            disabled={!dirty || busy}
            className="h-10 rounded-xl bg-plum px-5 text-sm font-medium text-white transition enabled:active:scale-95 enabled:hover:bg-plum-deep disabled:opacity-40"
          >
            {busy ? "กำลังบันทึก…" : "บันทึก"}
          </button>
          {!dev && (
            <form action="/auth/signout" method="post" className="hidden sm:block">
              <button className="text-sm text-muted hover:text-ink">ออก</button>
            </form>
          )}
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 p-4 pb-28 lg:grid-cols-[1fr_340px] lg:pb-4">
        <section>
          <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:static lg:mb-4 lg:flex lg:gap-1 lg:rounded-xl lg:border-0 lg:bg-white lg:p-1 lg:shadow-sm">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => { setTab(t.id); window.scrollTo({ top: 0 }); }}
                className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition lg:flex-1 lg:flex-row lg:justify-center lg:gap-2 lg:rounded-lg lg:px-3 lg:text-sm ${
                  tab === t.id ? "text-plum lg:bg-plum lg:text-white" : "text-muted lg:hover:bg-canvas"
                }`}
              >
                <t.Icon className="text-lg lg:text-sm" />
                {t.label}
              </button>
            ))}
          </nav>

          {tab === "links" && (
            <div className="space-y-3">
              <SharePanel />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <p className="text-sm text-muted">{data.links.length} รายการ</p>
                <div className="flex gap-2">
                  {([
                    ["link", "ลิงก์", FaPlus],
                    ["header", "หัวข้อ", FaHeading],
                    ["embed", "ฝังสื่อ", FaCirclePlay],
                  ] as const).map(([t, label, Icon]) => (
                    <button key={t} onClick={() => addItem(t)}
                      className={`flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-sm font-medium active:scale-95 ${t === "link" ? "bg-gold text-plum-deep" : "bg-white text-plum shadow-sm"}`}>
                      <Icon className="text-xs" /> {label}
                    </button>
                  ))}
                </div>
              </div>

              {data.links.map((l, i) => {
                const st = scheduleStatus(l, now);
                const emb = l.type === "embed" ? embedSrc(l.url) : null;
                const hasOpts = !!(l.startAt || l.endAt || l.featured);
                return (
                  <div
                    key={l.id}
                    draggable
                    onDragStart={() => (dragFrom.current = i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragFrom.current !== null) patch({ links: move(data.links, dragFrom.current, i) });
                      dragFrom.current = null;
                    }}
                    className={`rounded-2xl p-3.5 shadow-sm transition ${l.type === "header" ? "bg-plum/5" : "bg-white"} ${l.active && st === "live" ? "" : "opacity-60"}`}
                  >
                    <div className="flex gap-2.5">
                      <FaGripVertical className="mt-3.5 hidden shrink-0 cursor-grab text-muted/50 sm:block" />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex items-center gap-2 text-[11px] text-muted">
                          <span className="rounded-full bg-canvas px-2 py-0.5">
                            {l.type === "link" ? "ลิงก์" : l.type === "header" ? "หัวข้อ" : "ฝังสื่อ"}
                          </span>
                          {l.featured && <span className="text-gold">★ ปักหมุด</span>}
                          {st !== "live" && <span className="text-amber-700">{STATUS_LABEL[st]}</span>}
                        </div>
                        <input className={input}
                          placeholder={l.type === "header" ? "ชื่อหัวข้อ เช่น หลักสูตร" : l.type === "embed" ? "ชื่อ (ไม่บังคับ)" : "ชื่อปุ่ม เช่น สมัครเรียน"}
                          value={l.title} onChange={(e) => setLink(i, { title: e.target.value })} />
                        {l.type !== "header" && (
                          <input className={input} inputMode="url" autoCapitalize="none"
                            placeholder={l.type === "embed" ? "ลิงก์ YouTube / Spotify / Google Maps" : "https://…"}
                            value={l.url} onChange={(e) => setLink(i, { url: e.target.value })} />
                        )}
                        {l.type === "link" && (
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-canvas text-2xl" aria-hidden>
                                {l.image
                                  // eslint-disable-next-line @next/next/no-img-element
                                  ? <img src={l.image} alt="" className="h-full w-full object-cover" />
                                  : l.icon && PLATFORMS[l.icon]
                                    ? <span style={{ color: BRAND[l.icon] }}><SocialIcon platform={l.icon} /></span>
                                    : <span className="text-[10px] text-muted">ไม่มี</span>}
                              </div>
                              <select aria-label="ไอคอนแบรนด์" className={`${input} min-w-[8rem] flex-1`} value={l.icon ?? ""} onChange={(e) => setLink(i, { icon: e.target.value || undefined })}>
                                <option value="">ไอคอน: ไม่ใช้</option>
                                {Object.entries(PLATFORMS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                              </select>
                              <label className="flex h-11 shrink-0 cursor-pointer items-center rounded-xl border border-line px-3 text-sm active:scale-95">
                                {l.image ? "เปลี่ยนรูป" : "อัปโหลดรูป"}
                                <input type="file" accept="image/*" hidden
                                  onChange={async (e) => {
                                    const f = e.target.files?.[0];
                                    if (f) setLink(i, { image: await resizeImage(f, 96, true) });
                                    e.target.value = "";
                                  }} />
                              </label>
                              {l.image && (
                                <button type="button" onClick={() => setLink(i, { image: undefined })} className="h-11 shrink-0 px-1 text-xs text-muted underline">ลบรูป</button>
                              )}
                            </div>
                            {l.image && <p className="text-[11px] text-muted">รูปที่อัปโหลดจะแสดงแทนไอคอน (ตัดเป็นสี่เหลี่ยมจัตุรัสอัตโนมัติ)</p>}
                          </div>
                        )}
                        {l.type === "embed" && l.url && (
                          <p className={`text-xs ${emb ? "text-teal-700" : "text-red-600"}`}>
                            {emb ? "✓ ฝังได้" : "ยังไม่รองรับลิงก์นี้ (รองรับ YouTube, Spotify, Google Maps ที่เป็นลิงก์ค้นหาหรือ embed)"}
                          </p>
                        )}
                        {l.type !== "header" && (
                          <details open={hasOpts} className="group rounded-xl border border-line px-3 py-2 text-sm">
                            <summary className="cursor-pointer text-muted select-none">ตัวเลือกเพิ่มเติม (ตั้งเวลา{l.type === "link" ? " · ปักหมุด" : ""})</summary>
                            <div className="mt-3 space-y-3">
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <label className="text-xs text-muted">เริ่มแสดง
                                  <input type="datetime-local" className={`${input} mt-1`} value={l.startAt ?? ""}
                                    onChange={(e) => setLink(i, { startAt: e.target.value || undefined })} />
                                </label>
                                <label className="text-xs text-muted">หยุดแสดง
                                  <input type="datetime-local" className={`${input} mt-1`} value={l.endAt ?? ""}
                                    onChange={(e) => setLink(i, { endAt: e.target.value || undefined })} />
                                </label>
                              </div>
                              {l.type === "link" && (
                                <div className="flex flex-wrap items-center gap-3">
                                  <button onClick={() => setLink(i, { featured: !l.featured })}
                                    className={`flex h-10 items-center gap-2 rounded-xl border px-3 ${l.featured ? "border-gold bg-gold/10 text-plum-deep" : "border-line"}`}>
                                    {l.featured ? <FaStar className="text-gold" /> : <FaRegStar />} ปักหมุดไว้บนสุด
                                  </button>
                                </div>
                              )}
                              <p className="text-[11px] text-muted">เวลาตามเขตเวลาไทย · ปล่อยว่างถ้าไม่ต้องการจำกัด</p>
                            </div>
                          </details>
                        )}
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-center border-t border-line pt-2.5">
                      <p className="mr-auto text-xs text-muted">
                        {l.type === "link" ? `คลิก ${(clicksOf[l.id] ?? 0).toLocaleString()} ครั้ง (90 วัน)` : ""}
                      </p>
                      <label className="relative mr-1 inline-flex h-10 w-12 cursor-pointer items-center justify-center" title="เปิด/ปิดการแสดง">
                        <input type="checkbox" checked={l.active} onChange={(e) => setLink(i, { active: e.target.checked })} className="peer sr-only" />
                        <span className="h-6 w-11 rounded-full bg-line transition peer-checked:bg-plum after:absolute after:top-1/2 after:left-[0.2rem] after:h-5 after:w-5 after:-translate-y-1/2 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
                      </label>
                      <button title="เลื่อนขึ้น" onClick={() => patch({ links: move(data.links, i, i - 1) })} className="h-10 w-10 text-muted active:text-ink"><FaArrowUp className="mx-auto" /></button>
                      <button title="เลื่อนลง" onClick={() => patch({ links: move(data.links, i, i + 1) })} className="h-10 w-10 text-muted active:text-ink"><FaArrowDown className="mx-auto" /></button>
                      <button title="ลบ" onClick={() => askDelete(i)} className="h-10 w-10 text-red-400 active:text-red-600"><FaTrash className="mx-auto" /></button>
                    </div>
                  </div>
                );
              })}
              {data.links.length === 0 && <p className="py-10 text-center text-muted">ยังไม่มีรายการ กด "ลิงก์" เพื่อเริ่ม</p>}
            </div>
          )}

          {tab === "profile" && (
            <div className="space-y-5">
            <div className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex items-center gap-4">
                {data.profile.avatar
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={data.profile.avatar} alt="" className="h-20 w-20 rounded-full bg-canvas object-contain" />
                  : <div className="h-20 w-20 rounded-full bg-canvas" />}
                <div className="space-x-2">
                  <label className="cursor-pointer rounded-xl border border-line px-3 py-2.5 text-sm hover:bg-canvas">
                    เปลี่ยนรูป
                    <input type="file" accept="image/*" hidden
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) patch({ profile: { ...data.profile, avatar: await resizeImage(f, 256, false) } });
                        e.target.value = "";
                      }} />
                  </label>
                  <button onClick={() => patch({ profile: { ...data.profile, avatar: "/logo.png" } })} className="text-sm text-muted hover:underline">ใช้โลโก้ CAMT</button>
                </div>
              </div>
              <label className="block text-sm">ชื่อ
                <input className={`${input} mt-1`} value={data.profile.name} onChange={(e) => patch({ profile: { ...data.profile, name: e.target.value } })} />
              </label>
              <label className="block text-sm">คำอธิบายสั้น
                <textarea rows={3} className={`${input} mt-1`} value={data.profile.bio} onChange={(e) => patch({ profile: { ...data.profile, bio: e.target.value } })} />
              </label>
              <label className="block text-sm">ข้อความท้ายหน้า
                <input className={`${input} mt-1`} placeholder={DEFAULT_FOOTER} value={data.profile.footer ?? DEFAULT_FOOTER}
                  onChange={(e) => patch({ profile: { ...data.profile, footer: e.target.value } })} />
                <span className="mt-1 block text-xs text-muted">ลบข้อความให้ว่างเพื่อซ่อนส่วนท้ายหน้า</span>
              </label>
            </div>
            <div className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="font-display text-base font-bold text-plum-deep">ตัวอักษรและขนาด</h2>
              <div>
                <p className="mb-2 text-sm">ฟอนต์</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <button onClick={() => setTheme({ font: undefined })}
                    className={`h-12 rounded-xl border px-3 text-left text-sm ${!data.theme.font ? "border-plum bg-plum/5" : "border-line"}`}>
                    ค่าเริ่มต้น<span className="block text-[11px] text-muted">Bai Jamjuree + Anuphan</span>
                  </button>
                  {Object.entries(FONT_OPTIONS).map(([k, f]) => (
                    <button key={k} onClick={() => setTheme({ font: k })} style={{ fontFamily: `var(${f.cssVar}), sans-serif` }}
                      className={`h-12 rounded-xl border px-3 text-left text-sm ${data.theme.font === k ? "border-plum bg-plum/5" : "border-line"}`}>
                      ตัวอย่าง กขค Aa<span className="block text-[11px] text-muted">{f.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-4">
                {([
                  ["nameSize", "ขนาดชื่อ", NAME_SIZE],
                  ["bioSize", "ขนาดคำอธิบาย", BIO_SIZE],
                  ["linkSize", "ขนาดตัวอักษรบนปุ่มลิงก์", LINK_SIZE],
                ] as const).map(([k, label, r]) => (
                  <label key={k} className="block text-sm">
                    <span className="flex justify-between gap-2">{label}<b>{data.theme[k] ?? r.def}px</b></span>
                    <input type="range" min={r.min} max={r.max} step={1} value={data.theme[k] ?? r.def}
                      onChange={(e) => setTheme({ [k]: Number(e.target.value) })}
                      className="mt-2 h-8 w-full accent-plum" />
                    {data.theme[k] !== undefined && data.theme[k] !== r.def && (
                      <button type="button" onClick={() => setTheme({ [k]: undefined })} className="text-xs text-muted underline">คืนค่าเริ่มต้น</button>
                    )}
                  </label>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {([
                  ["spacing", "ระยะห่างปุ่ม", [["tight", "แน่น"], ["normal", "ปกติ"], ["loose", "โปร่ง"]]],
                  ["logo", "ขนาดโลโก้", [["sm", "เล็ก"], ["md", "กลาง"], ["lg", "ใหญ่"]]],
                ] as const).map(([k, label, opts]) => (
                  <div key={k} className="text-sm">
                    <p className="mb-2">{label}</p>
                    <div className="flex gap-2">
                      {opts.map(([v, text]) => {
                        const on = (data.theme[k] ?? (k === "spacing" ? "normal" : "md")) === v;
                        return (
                          <button key={v} onClick={() => setTheme({ [k]: v })}
                            className={`h-11 flex-1 rounded-xl border ${on ? "border-plum bg-plum text-white" : "border-line"}`}>
                            {text}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-3 rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="font-display text-base font-bold text-plum-deep">ตัวอย่างเวลาแชร์ลิงก์</h2>
              <p className="text-xs text-muted">สิ่งที่แสดงเมื่อส่งลิงก์ใน LINE, Facebook หรือค้นหาใน Google เว้นว่างเพื่อใช้ค่าอัตโนมัติจากชื่อ/คำอธิบาย/ธีม</p>
              <label className="block text-sm">ชื่อเรื่อง
                <input className={`${input} mt-1`} placeholder={`${data.profile.name} · Link Bio`} value={data.seo?.title ?? ""}
                  onChange={(e) => patch({ seo: { ...data.seo, title: e.target.value } })} />
              </label>
              <label className="block text-sm">คำอธิบาย
                <textarea rows={2} className={`${input} mt-1`} placeholder={data.profile.bio} value={data.seo?.description ?? ""}
                  onChange={(e) => patch({ seo: { ...data.seo, description: e.target.value } })} />
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex h-11 cursor-pointer items-center rounded-xl border border-line px-4 text-sm active:scale-95">
                  {data.seo?.image ? "เปลี่ยนรูปตัวอย่าง" : "อัปโหลดรูปตัวอย่าง (ไม่บังคับ)"}
                  <input type="file" accept="image/*" hidden
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) patch({ seo: { ...data.seo, image: await resizeCover(f, 1200, 630, 380_000) } });
                      e.target.value = "";
                    }} />
                </label>
                <button type="button" onClick={async () => patch({ seo: { ...data.seo, image: await makeShareImage(data) } })}
                  className="h-11 rounded-xl border border-line px-4 text-sm active:scale-95">สร้างรูปจากธีมนี้</button>
                {data.seo?.image && <button onClick={() => patch({ seo: { ...data.seo, image: undefined } })} className="text-xs text-muted underline">ลบ ใช้รูปอัตโนมัติ</button>}
              </div>
              <div className="overflow-hidden rounded-xl border border-line text-left">
                <div className="flex aspect-[1200/630] items-center justify-center text-center text-sm font-bold"
                  style={data.seo?.image
                    ? { backgroundImage: `url("${data.seo.image}")`, backgroundSize: "cover" }
                    : { background: `linear-gradient(165deg, ${data.theme.bg1}, ${data.theme.bg2})`, color: data.theme.text }}>
                  {!data.seo?.image && data.profile.name}
                </div>
                <div className="bg-canvas px-3 py-2">
                  <p className="text-[11px] text-muted">{typeof location !== "undefined" ? location.host : ""}</p>
                  <p className="truncate text-sm font-medium">{data.seo?.title || `${data.profile.name} · Link Bio`}</p>
                  <p className="line-clamp-2 text-xs text-muted">{data.seo?.description || data.profile.bio}</p>
                </div>
              </div>
            </div>
            <div className="space-y-3 rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="font-display text-base font-bold text-plum-deep">รูปพื้นหลัง</h2>
              <div className="flex items-center gap-4">
                <div className="h-24 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-canvas"
                  style={data.theme.bgImage ? { backgroundImage: `url("${data.theme.bgImage}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined} />
                <div className="space-y-2">
                  <label className="inline-flex h-11 cursor-pointer items-center rounded-xl border border-line px-4 text-sm active:scale-95">
                    {data.theme.bgImage ? "เปลี่ยนรูป" : "เลือกรูปพื้นหลัง"}
                    <input type="file" accept="image/*" hidden
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) setTheme({ bgImage: await resizeImage(f, 1280, false, true, 550_000) });
                        e.target.value = "";
                      }} />
                  </label>
                  {data.theme.bgImage && (
                    <button onClick={() => setTheme({ bgImage: undefined })} className="block text-xs text-muted underline">ลบรูป ใช้สีธีมแทน</button>
                  )}
                  <p className="text-xs text-muted">แนะนำรูปแนวตั้ง ระบบย่อรูปให้อัตโนมัติ</p>
                </div>
              </div>
              {data.theme.bgImage && (
                <label className="block text-sm">
                  <span className="flex justify-between">ชั้นสีธีมทับรูป (ช่วยให้อ่านตัวอักษรง่าย)<b>{data.theme.bgDim ?? BG_DIM.def}%</b></span>
                  <input type="range" min={BG_DIM.min} max={BG_DIM.max} step={5} value={data.theme.bgDim ?? BG_DIM.def}
                    onChange={(e) => setTheme({ bgDim: Number(e.target.value) })} className="mt-2 h-8 w-full accent-plum" />
                  <span className="text-xs text-muted">ถ้ารูปสว่าง ใช้ตัวอักษรสีเข้ม ถ้ารูปมืด ใช้ตัวอักษรสีขาว (เปลี่ยนที่ "ปรับแต่งเอง")</span>
                </label>
              )}
            </div>
            <div className="space-y-3">
              <h2 className="font-display px-1 text-base font-bold text-plum-deep">สไตล์หน้าเว็บ</h2>
              <ThemePicker theme={data.theme} onChange={(theme) => patch({ theme })} />
            </div>
            </div>
          )}

          {tab === "stats" && <StatsPanel stats={stats} links={data.links} />}
          {tab === "admins" && <AdminsPanel ask={setConfirm} notify={notify} />}
        </section>

        <aside className="hidden lg:block">
          <div className="sticky top-20 mx-auto w-[300px]">
            <p className="mb-2 text-center text-xs text-muted">พรีวิวมือถือ (สด)</p>
            <div className="h-[600px] overflow-y-auto rounded-[2rem] border-[6px] border-plum-deep bg-white shadow-xl">
              <LinkPage data={data} preview />
            </div>
          </div>
        </aside>
      </div>

      {msg && (
        <div role="status" className={`fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-3 text-sm font-medium text-white shadow-lg lg:bottom-6 ${msg.ok ? "bg-teal-700" : "bg-red-600"}`}>
          {msg.ok ? "✓ " : "✕ "}{msg.text}
        </div>
      )}
      <ConfirmDialog state={confirm} onClose={() => setConfirm(null)} />

      {showPreview && (
        <div className="fixed inset-0 z-40 overflow-y-auto lg:hidden">
          <LinkPage data={data} preview />
          <button
            onClick={() => setShowPreview(false)}
            className="fixed top-[max(1rem,env(safe-area-inset-top))] right-4 flex h-11 items-center gap-2 rounded-full bg-black/60 px-4 text-sm text-white backdrop-blur"
          >
            <FaXmark /> ปิดพรีวิว
          </button>
        </div>
      )}
    </div>
  );
}
