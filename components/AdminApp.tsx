"use client";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { FaArrowUp, FaArrowDown, FaGripVertical, FaPlus, FaTrash, FaArrowUpRightFromSquare, FaLink, FaShareNodes, FaUser, FaPalette, FaEye, FaXmark } from "react-icons/fa6";
import type { IconType } from "react-icons";
import LinkPage from "./LinkPage";
import { PLATFORMS, SocialIcon } from "./SocialIcon";
import { Clicks, LinkItem, PRESETS, SiteData, Social, Theme } from "@/lib/types";

type Tab = "links" | "socials" | "profile" | "design";
const TABS: { id: Tab; label: string; Icon: IconType }[] = [
  { id: "links", label: "ลิงก์", Icon: FaLink },
  { id: "socials", label: "โซเชียล", Icon: FaShareNodes },
  { id: "profile", label: "โปรไฟล์", Icon: FaUser },
  { id: "design", label: "ดีไซน์", Icon: FaPalette },
];

const uid = () => crypto.randomUUID().slice(0, 8);
const input =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-base outline-none sm:text-sm focus:border-plum-soft focus:ring-2 focus:ring-plum-soft/20";

function move<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length || from === to) return arr;
  const a = [...arr];
  a.splice(to, 0, a.splice(from, 1)[0]);
  return a;
}

export default function AdminApp({
  initial, clicks, email, dev,
}: { initial: SiteData; clicks: Clicks; email: string; dev: boolean }) {
  const [data, setData] = useState<SiteData>(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [tab, setTab] = useState<Tab>("links");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const dragFrom = useRef<number | null>(null);

  const dirty = useMemo(() => JSON.stringify(data) !== saved, [data, saved]);
  const patch = (p: Partial<SiteData>) => setData((d) => ({ ...d, ...p }));
  const totalClicks = data.links.reduce((s, l) => s + (clicks[l.id] ?? 0), 0);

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
  const setSocial = (i: number, p: Partial<Social>) =>
    patch({ socials: data.socials.map((s, k) => (k === i ? { ...s, ...p } : s)) });
  const setTheme = (p: Partial<Theme>) => patch({ theme: { ...data.theme, ...p } });

  const pickAvatar = (file?: File) => {
    if (!file) return;
    const img = new window.Image();
    img.onload = () => {
      const s = 256 / Math.max(img.width, img.height, 1);
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * Math.min(s, 1));
      c.height = Math.round(img.height * Math.min(s, 1));
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      patch({ profile: { ...data.profile, avatar: c.toDataURL("image/png") } });
    };
    img.src = URL.createObjectURL(file);
  };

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
          {msg && <span className={`text-sm ${msg.ok ? "text-teal-700" : "text-red-600"}`}>{msg.text}</span>}
          <a href="/" target="_blank" className="hidden items-center gap-1 text-sm text-plum hover:underline sm:flex">
            ดูหน้าเว็บ <FaArrowUpRightFromSquare className="text-xs" />
          </a>
          <button onClick={() => setShowPreview(true)} aria-label="พรีวิว" className="flex h-10 w-10 items-center justify-center rounded-xl border border-line text-plum active:scale-95 lg:hidden">
            <FaEye />
          </button>
          <button
            onClick={save}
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
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted">
                  {data.links.length} ลิงก์ · คลิกรวม <b className="text-ink">{totalClicks.toLocaleString()}</b> ครั้ง
                </p>
                <button
                  onClick={() => patch({ links: [{ id: uid(), title: "", url: "", active: true }, ...data.links] })}
                  className="flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-sm font-medium text-plum-deep hover:bg-gold-soft"
                >
                  <FaPlus /> เพิ่มลิงก์
                </button>
              </div>
              {data.links.map((l, i) => (
                <div
                  key={l.id}
                  draggable
                  onDragStart={() => (dragFrom.current = i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragFrom.current !== null) patch({ links: move(data.links, dragFrom.current, i) });
                    dragFrom.current = null;
                  }}
                  className={`rounded-2xl bg-white p-3.5 shadow-sm transition ${l.active ? "" : "opacity-60"}`}
                >
                  <div className="flex gap-2.5">
                    <FaGripVertical className="mt-3.5 hidden shrink-0 cursor-grab text-muted/50 sm:block" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <input className={input} placeholder="ชื่อปุ่ม เช่น สมัครเรียน" value={l.title}
                        onChange={(e) => setLink(i, { title: e.target.value })} />
                      <input className={input} inputMode="url" autoCapitalize="none" placeholder="https://…" value={l.url}
                        onChange={(e) => setLink(i, { url: e.target.value })} />
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center border-t border-line pt-2.5">
                    <p className="mr-auto text-xs text-muted">คลิก {(clicks[l.id] ?? 0).toLocaleString()} ครั้ง</p>
                    <label className="relative mr-1 inline-flex h-10 w-12 cursor-pointer items-center justify-center" title="เปิด/ปิดการแสดง">
                      <input type="checkbox" checked={l.active} onChange={(e) => setLink(i, { active: e.target.checked })} className="peer sr-only" />
                      <span className="h-6 w-11 rounded-full bg-line transition peer-checked:bg-plum after:absolute after:top-1/2 after:left-[0.2rem] after:h-5 after:w-5 after:-translate-y-1/2 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
                    </label>
                    <button title="เลื่อนขึ้น" onClick={() => patch({ links: move(data.links, i, i - 1) })} className="h-10 w-10 text-muted active:text-ink"><FaArrowUp className="mx-auto" /></button>
                    <button title="เลื่อนลง" onClick={() => patch({ links: move(data.links, i, i + 1) })} className="h-10 w-10 text-muted active:text-ink"><FaArrowDown className="mx-auto" /></button>
                    <button title="ลบ" onClick={() => confirm(`ลบ "${l.title || "ลิงก์นี้"}" ?`) && patch({ links: data.links.filter((_, k) => k !== i) })} className="h-10 w-10 text-red-400 active:text-red-600"><FaTrash className="mx-auto" /></button>
                  </div>
                </div>
              ))}
              {data.links.length === 0 && <p className="py-10 text-center text-muted">ยังไม่มีลิงก์ กด "เพิ่มลิงก์" เพื่อเริ่ม</p>}
            </div>
          )}

          {tab === "socials" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted">ไอคอนโซเชียลที่แสดงใต้ชื่อ</p>
                <button
                  onClick={() => patch({ socials: [...data.socials, { id: uid(), platform: "facebook", url: "" }] })}
                  className="flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-sm font-medium text-plum-deep hover:bg-gold-soft"
                >
                  <FaPlus /> เพิ่มช่องทาง
                </button>
              </div>
              {data.socials.map((s, i) => (
                <div key={s.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 shadow-sm">
                  <SocialIcon platform={s.platform} className="shrink-0 text-xl text-plum" />
                  <select className={`${input} !w-auto min-w-0 flex-1 sm:!w-36 sm:flex-none`} value={s.platform} onChange={(e) => setSocial(i, { platform: e.target.value })}>
                    {Object.entries(PLATFORMS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                  <input className={`${input} !w-full order-last sm:order-none sm:!w-auto sm:flex-1`}
                    placeholder={s.platform === "email" ? "mailto:name@camt.info" : s.platform === "phone" ? "tel:0812345678" : "https://…"}
                    value={s.url} onChange={(e) => setSocial(i, { url: e.target.value })} />
                  <button onClick={() => patch({ socials: move(data.socials, i, i - 1) })} className="h-10 w-10 text-muted hover:text-ink"><FaArrowUp /></button>
                  <button onClick={() => patch({ socials: move(data.socials, i, i + 1) })} className="h-10 w-10 text-muted hover:text-ink"><FaArrowDown /></button>
                  <button onClick={() => patch({ socials: data.socials.filter((_, k) => k !== i) })} className="h-10 w-10 text-red-400 hover:text-red-600"><FaTrash className="mx-auto" /></button>
                </div>
              ))}
              {data.socials.length === 0 && <p className="py-10 text-center text-muted">ยังไม่มีช่องทางโซเชียล</p>}
            </div>
          )}

          {tab === "profile" && (
            <div className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
              <div className="flex items-center gap-4">
                {data.profile.avatar
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={data.profile.avatar} alt="" className="h-20 w-20 rounded-full bg-canvas object-contain" />
                  : <div className="h-20 w-20 rounded-full bg-canvas" />}
                <div className="space-x-2">
                  <label className="cursor-pointer rounded-lg border border-line px-3 py-2 text-sm hover:bg-canvas">
                    เปลี่ยนรูป
                    <input type="file" accept="image/*" hidden onChange={(e) => pickAvatar(e.target.files?.[0])} />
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
            </div>
          )}

          {tab === "design" && (
            <div className="space-y-5 rounded-xl bg-white p-5 shadow-sm">
              <div>
                <p className="mb-2 text-sm font-medium">ธีมสำเร็จรูป</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {Object.entries(PRESETS).map(([name, t]) => (
                    <button key={name} onClick={() => patch({ theme: t })}
                      className="overflow-hidden rounded-lg border border-line text-xs transition hover:ring-2 hover:ring-plum-soft">
                      <div className="h-10" style={{ background: `linear-gradient(160deg, ${t.bg1}, ${t.bg2})` }}>
                        <div className="mx-auto mt-3 h-3 w-3/4 rounded-full" style={t.style === "outline" ? { border: `2px solid ${t.button}` } : { background: t.button }} />
                      </div>
                      <div className="p-1.5">{name}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {([["bg1", "พื้นหลัง (เริ่ม)"], ["bg2", "พื้นหลัง (จบ)"], ["text", "สีตัวอักษร"], ["button", "สีปุ่ม"], ["buttonText", "สีตัวอักษรปุ่ม"]] as const).map(([k, label]) => (
                  <label key={k} className="flex items-center gap-2 text-sm">
                    <input type="color" value={data.theme[k]} onChange={(e) => setTheme({ [k]: e.target.value })} className="h-9 w-9 cursor-pointer rounded border border-line" />
                    {label}
                  </label>
                ))}
              </div>
              <div className="flex gap-2 text-sm">
                {(["solid", "outline"] as const).map((s) => (
                  <button key={s} onClick={() => setTheme({ style: s })}
                    className={`rounded-lg border px-4 py-2 ${data.theme.style === s ? "border-plum bg-plum text-white" : "border-line"}`}>
                    {s === "solid" ? "ปุ่มทึบ" : "ปุ่มเส้นขอบ"}
                  </button>
                ))}
              </div>
            </div>
          )}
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
