# CAMT Link Bio

Next.js + Supabase (ฐานข้อมูล + Google login) + Vercel

- `/` หน้าสาธารณะ
- `/admin` หน้าแอดมิน (ล็อกอินด้วย Google, เฉพาะอีเมลใน `ADMIN_EMAILS`)

## รันในเครื่อง
`npm run dev` → http://localhost:3100  
ถ้ายังไม่ตั้งค่า Supabase จะเข้า /admin ได้เลยโดยไม่ต้องล็อกอิน (เฉพาะโหมด dev) และเก็บข้อมูลใน `.data/`

## ขึ้นเว็บ
1. **Supabase** (supabase.com) สร้างโปรเจกต์ → SQL Editor → รัน `supabase/schema.sql`
2. Supabase → Authentication → Providers → เปิด **Google** (ต้องสร้าง OAuth Client ใน Google Cloud Console แล้วใส่ Client ID/Secret; Authorized redirect URI ใช้ค่าที่ Supabase แสดง)
3. Supabase → Authentication → URL Configuration → ใส่ Site URL เป็นโดเมนจริง และเพิ่ม `https://โดเมน/auth/callback` ใน Redirect URLs
4. **Vercel** (vercel.com) → Import โปรเจกต์นี้ → ตั้ง Environment Variables ตาม `.env.example`
5. Deploy → ผูกโดเมนที่ Vercel → Settings → Domains

เพิ่ม/ลบแอดมิน: แก้ `ADMIN_EMAILS` (คั่นด้วย comma) ใน Vercel แล้ว Redeploy
