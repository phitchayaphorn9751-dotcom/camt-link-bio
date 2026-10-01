-- รันใน Supabase > SQL Editor
create table if not exists site (
  id int primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists clicks (
  link_id text primary key,
  count bigint not null default 0
);

-- ปิดการเข้าถึงตรง ๆ จาก client (เซิร์ฟเวอร์ใช้ service role)
alter table site enable row level security;
alter table clicks enable row level security;

create or replace function increment_click(p_id text) returns void
language sql security definer as $$
  insert into clicks(link_id, count) values (p_id, 1)
  on conflict (link_id) do update set count = clicks.count + 1;
$$;
revoke all on function increment_click(text) from public, anon, authenticated;
