import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { Clicks, DEFAULT_SITE, SiteData } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const hasSupabase = !!(url && serviceKey && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const db = () => createClient(url!, serviceKey!, { auth: { persistSession: false } });

// โหมดพัฒนา (ไม่มี Supabase): เก็บเป็นไฟล์ใน .data/
const FILE = path.join(process.cwd(), ".data", "store.json");
type FileShape = { site: SiteData; clicks: Clicks };

async function readFile(): Promise<FileShape> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return { site: DEFAULT_SITE, clicks: {} };
  }
}
async function writeFile(d: FileShape) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(d, null, 2));
}

export async function getSite(): Promise<SiteData> {
  if (hasSupabase) {
    const { data } = await db().from("site").select("data").eq("id", 1).maybeSingle();
    return (data?.data as SiteData) ?? DEFAULT_SITE;
  }
  return (await readFile()).site;
}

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

export async function getClicks(): Promise<Clicks> {
  if (hasSupabase) {
    const { data } = await db().from("clicks").select("link_id,count");
    return Object.fromEntries((data ?? []).map((r) => [r.link_id, Number(r.count)]));
  }
  return (await readFile()).clicks;
}

export async function addClick(id: string) {
  try {
    if (hasSupabase) {
      await db().rpc("increment_click", { p_id: id });
      return;
    }
    if (process.env.NODE_ENV === "production") return;
    const f = await readFile();
    f.clicks[id] = (f.clicks[id] ?? 0) + 1;
    await writeFile(f);
  } catch {
    // การนับสถิติล้มเหลวต้องไม่ทำให้ผู้ใช้เข้าลิงก์ไม่ได้
  }
}
