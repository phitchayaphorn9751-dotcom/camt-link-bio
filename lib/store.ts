import { unstable_cache } from "next/cache";
import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { bkkDay } from "./linkutils";
import { DEFAULT_SITE, SiteData, StatRow } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const hasSupabase = !!(url && serviceKey && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const db = () => createClient(url!, serviceKey!, { auth: { persistSession: false } });

// โหมดพัฒนา (ไม่มี Supabase): เก็บเป็นไฟล์ใน .data/
const FILE = path.join(process.cwd(), ".data", "store.json");
type FileShape = { site: SiteData; stats: Record<string, Record<string, number>>; admins?: string[] };

async function readFile(): Promise<FileShape> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return { site: DEFAULT_SITE, stats: {} };
  }
}
async function writeFile(d: FileShape) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(d, null, 2));
}

/** อ่านจากฐานข้อมูลตรง ๆ (ไม่แคช): ใช้ในหน้า admin เพื่อให้เห็นข้อมูลล่าสุดเสมอ */
export async function getSiteFresh(): Promise<SiteData> {
  if (hasSupabase) {
    const { data, error } = await db().from("site").select("data").eq("id", 1).maybeSingle();
    if (error) throw new Error(`อ่านข้อมูลไม่สำเร็จ: ${error.message}`);
    return (data?.data as SiteData) ?? DEFAULT_SITE;
  }
  return (await readFile()).site;
}

/**
 * ข้อมูลสำหรับหน้าสาธารณะ: แคชไว้ ไม่ต้องถามฐานข้อมูลทุกครั้งที่มีคนเข้า
 * ล้างแคชอัตโนมัติเมื่อกดบันทึกใน admin (tag "site") และหมดอายุเองทุก 1 ชั่วโมงเพื่อความปลอดภัย
 */
export const getSite = unstable_cache(getSiteFresh, ["site-v2"], { tags: ["site"], revalidate: 3600 });

export async function saveSite(site: SiteData) {
  if (hasSupabase) {
    const { error } = await db()
      .from("site")
      .upsert({ id: 1, data: site, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return;
  }
  if (process.env.NODE_ENV === "production") throw new Error("ยังไม่ได้ตั้งค่า Supabase");
  const f = await readFile();
  await writeFile({ ...f, site });
}

const PAGE = 1000;

/** สถิติ 90 วันล่าสุด (ดึงทีละหน้า เพราะ Supabase จำกัด 1,000 แถวต่อครั้ง) */
export async function getStats(): Promise<StatRow[]> {
  const since = bkkDay(-89);
  if (hasSupabase) {
    const rows: StatRow[] = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await db()
        .from("daily_stats")
        .select("day,key,count")
        .gte("day", since)
        .range(from, from + PAGE - 1);
      if (error) {
        console.error("getStats", error.message);
        break;
      }
      rows.push(...(data ?? []).map((r) => ({ day: r.day as string, key: r.key as string, count: Number(r.count) })));
      if (!data || data.length < PAGE) break;
    }
    return rows;
  }
  const f = await readFile();
  return Object.entries(f.stats ?? {}).flatMap(([day, keys]) =>
    day < since ? [] : Object.entries(keys).map(([key, count]) => ({ day, key, count })),
  );
}

/** นับ 1 ครั้ง: key = "view" หรือ id ลิงก์ */
export async function addStat(key: string) {
  const day = bkkDay();
  try {
    if (hasSupabase) {
      const { error } = await db().rpc("increment_stat", { p_day: day, p_key: key });
      if (error) console.error("addStat", error.message);
      return;
    }
    if (process.env.NODE_ENV === "production") return;
    const f = await readFile();
    f.stats ??= {};
    f.stats[day] ??= {};
    f.stats[day][key] = (f.stats[day][key] ?? 0) + 1;
    await writeFile(f);
  } catch (e) {
    // การนับสถิติล้มเหลวต้องไม่ทำให้ผู้ใช้เข้าลิงก์ไม่ได้
    console.error("addStat", e);
  }
}

/** รายชื่ออีเมลแอดมินที่เพิ่มผ่านหน้า admin (เก็บแยกจากข้อมูลหน้าเว็บ เพื่อไม่ให้ถูกเปิดเผย) */
export async function getAdminEmails(): Promise<string[]> {
  if (hasSupabase) {
    const { data } = await db().from("site").select("data").eq("id", 2).maybeSingle();
    return Array.isArray(data?.data?.admins) ? (data!.data.admins as string[]) : [];
  }
  return (await readFile()).admins ?? [];
}

export async function saveAdminEmails(admins: string[]) {
  if (hasSupabase) {
    const { error } = await db().from("site").upsert({ id: 2, data: { admins }, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return;
  }
  if (process.env.NODE_ENV === "production") throw new Error("ยังไม่ได้ตั้งค่า Supabase");
  const f = await readFile();
  await writeFile({ ...f, admins });
}

/** ใช้กับ cron: อ่านฐานข้อมูลเบา ๆ เพื่อไม่ให้โปรเจกต์ Supabase ถูก pause */
export async function ping(): Promise<boolean> {
  if (!hasSupabase) return true;
  const { error } = await db().from("site").select("id").limit(1);
  return !error;
}
