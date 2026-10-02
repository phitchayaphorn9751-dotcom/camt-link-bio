"use client";
import { useEffect, useState } from "react";
import { FaTrash, FaUserShield } from "react-icons/fa6";
import type { ConfirmState } from "./ConfirmDialog";

type Data = { owners: string[]; admins: string[]; me?: string };

export default function AdminsPanel({ ask, notify }: { ask: (s: ConfirmState) => void; notify: (ok: boolean, text: string) => void }) {
  const [d, setD] = useState<Data | null>(null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/admins").then((r) => r.json()).then(setD).catch(() => notify(false, "โหลดรายชื่อไม่สำเร็จ"));
  }, [notify]);

  const call = async (method: "POST" | "DELETE", em: string) => {
    setBusy(true);
    try {
      const r = await fetch("/api/admin/admins", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: em }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "ไม่สำเร็จ");
      setD((p) => ({ ...p, ...j }));
      notify(true, method === "POST" ? "เพิ่มผู้ดูแลแล้ว" : "ลบผู้ดูแลแล้ว");
      if (method === "POST") setEmail("");
    } catch (e) {
      notify(false, (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const add = () =>
    ask({
      title: "เพิ่มผู้ดูแล?",
      body: `${email.trim()} จะเข้าหน้านี้และแก้ไขหน้า Link Bio ได้ทันที`,
      ok: "เพิ่ม",
      run: () => call("POST", email),
    });
  const remove = (em: string) =>
    ask({ title: `ลบผู้ดูแล ${em}?`, body: "บัญชีนี้จะเข้าหน้า admin ไม่ได้อีก", ok: "ลบ", danger: true, run: () => call("DELETE", em) });

  const row = "flex items-center gap-3 rounded-xl border border-line bg-white px-3.5 py-3 text-sm";
  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="font-display text-base font-bold text-plum-deep">เพิ่มผู้ดูแล</h2>
        <div className="flex gap-2">
          <input type="email" inputMode="email" autoCapitalize="none" placeholder="อีเมล Google เช่น name@camt.info" value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-line px-3.5 py-2.5 text-base outline-none focus:border-plum-soft focus:ring-2 focus:ring-plum-soft/20 sm:text-sm" />
          <button onClick={add} disabled={busy || !email.includes("@")} className="h-11 shrink-0 rounded-xl bg-plum px-5 text-sm font-medium text-white disabled:opacity-40 active:scale-95">
            เพิ่ม
          </button>
        </div>
        <p className="text-xs leading-relaxed text-muted">
          ผู้ดูแลต้องล็อกอินด้วยบัญชี Google ของอีเมลนั้น ถ้าแอป Google ยังเป็นโหมด Testing ต้องเพิ่มอีเมลนี้ใน Test users ที่ Google Cloud ด้วย
        </p>
      </div>

      <div className="space-y-2 rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="font-display mb-1 text-base font-bold text-plum-deep">รายชื่อผู้ดูแล</h2>
        {!d && <p className="text-sm text-muted">กำลังโหลด…</p>}
        {d?.owners.map((o) => (
          <div key={o} className={row}>
            <FaUserShield className="text-plum" />
            <span className="min-w-0 flex-1 truncate">{o}</span>
            <span className="rounded-full bg-canvas px-2 py-0.5 text-[11px] text-muted">เจ้าของระบบ</span>
          </div>
        ))}
        {d?.admins.map((a) => (
          <div key={a} className={row}>
            <span className="min-w-0 flex-1 truncate">{a}{a === d.me?.toLowerCase() && <span className="ml-2 text-xs text-muted">(คุณ)</span>}</span>
            {a !== d.me?.toLowerCase() && (
              <button onClick={() => remove(a)} aria-label={`ลบ ${a}`} className="h-10 w-10 text-red-400 active:text-red-600"><FaTrash className="mx-auto" /></button>
            )}
          </div>
        ))}
        {d && d.owners.length + d.admins.length === 0 && <p className="text-sm text-muted">ยังไม่มีรายชื่อ</p>}
        <p className="pt-1 text-xs text-muted">เจ้าของระบบกำหนดที่ ADMIN_EMAILS ใน Vercel ลบผ่านหน้านี้ไม่ได้ จึงไม่มีทางล็อกตัวเองออก</p>
      </div>
    </div>
  );
}
