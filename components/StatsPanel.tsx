"use client";
import { useMemo, useState } from "react";
import { bkkDay } from "@/lib/linkutils";
import type { LinkItem, StatRow } from "@/lib/types";

const fmt = (n: number) => n.toLocaleString("th-TH");
const short = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("th-TH", { day: "numeric", month: "short", timeZone: "UTC" });

function Bars({ title, days, values, color }: { title: string; days: string[]; values: number[]; color: string }) {
  const max = Math.max(1, ...values);
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="text-sm font-medium">{title}</h3>
        <span className="text-xs text-muted">สูงสุด {fmt(Math.max(...values, 0))}/วัน</span>
      </div>
      <div className="flex h-28 items-end gap-[3px]" role="img" aria-label={`${title} รายวัน`}>
        {values.map((v, i) => (
          <div key={days[i]} className="flex h-full flex-1 items-end" title={`${short(days[i])}: ${fmt(v)}`}>
            <div className="w-full rounded-t" style={{ height: `${Math.max(v ? 4 : 1, (v / max) * 100)}%`, background: v ? color : "#E7E1EF" }} />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-muted">
        <span>{short(days[0])}</span>
        <span>{short(days[days.length - 1])}</span>
      </div>
    </div>
  );
}

export default function StatsPanel({ stats, links }: { stats: StatRow[]; links: LinkItem[] }) {
  const [range, setRange] = useState<7 | 30>(7);

  const d = useMemo(() => {
    const days = Array.from({ length: range }, (_, i) => bkkDay(i - range + 1));
    const set = new Set(days);
    const views = new Map<string, number>();
    const clicks = new Map<string, number>();
    const perLink = new Map<string, number>();
    for (const r of stats) {
      if (!set.has(r.day)) continue;
      if (r.key === "view") views.set(r.day, (views.get(r.day) ?? 0) + r.count);
      else {
        clicks.set(r.day, (clicks.get(r.day) ?? 0) + r.count);
        perLink.set(r.key, (perLink.get(r.key) ?? 0) + r.count);
      }
    }
    const v = days.map((x) => views.get(x) ?? 0);
    const c = days.map((x) => clicks.get(x) ?? 0);
    const tv = v.reduce((a, b) => a + b, 0);
    const tc = c.reduce((a, b) => a + b, 0);
    const rank = links
      .filter((l) => l.type === "link")
      .map((l) => ({ l, n: perLink.get(l.id) ?? 0 }))
      .sort((a, b) => b.n - a.n);
    return { days, v, c, tv, tc, rank };
  }, [stats, links, range]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {([7, 30] as const).map((n) => (
          <button key={n} onClick={() => setRange(n)}
            className={`rounded-full px-4 py-2 text-sm ${range === n ? "bg-plum text-white" : "bg-white text-muted shadow-sm"}`}>
            {n} วันล่าสุด
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          ["เข้าชม", fmt(d.tv)],
          ["คลิกลิงก์", fmt(d.tc)],
          ["อัตราคลิก", d.tv ? `${Math.round((d.tc / d.tv) * 100)}%` : "–"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-white p-3.5 shadow-sm">
            <p className="text-xs text-muted">{k}</p>
            <p className="font-display mt-1 text-2xl font-bold text-plum-deep">{v}</p>
          </div>
        ))}
      </div>

      <Bars title="เข้าชมหน้าเว็บ" days={d.days} values={d.v} color="#4A2A6B" />
      <Bars title="คลิกลิงก์" days={d.days} values={d.c} color="#C9A227" />

      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <h3 className="mb-3 text-sm font-medium">ลิงก์ยอดนิยม ({range} วัน)</h3>
        {d.rank.length === 0 && <p className="text-sm text-muted">ยังไม่มีลิงก์</p>}
        <ul className="space-y-3">
          {d.rank.map(({ l, n }) => (
            <li key={l.id}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate">{l.title || l.url}</span>
                <b className="shrink-0">{fmt(n)}</b>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-line">
                <div className="h-full rounded-full bg-gold" style={{ width: `${d.rank[0].n ? (n / d.rank[0].n) * 100 : 0}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-center text-xs text-muted">เวลาอ้างอิงเป็นเวลาไทย · เก็บย้อนหลังสูงสุด 90 วัน</p>
    </div>
  );
}
