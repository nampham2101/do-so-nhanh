-- Đổ Số Nhanh — initial schema + seed (Miền Nam)

create table if not exists public.provinces (
  slug text primary key,
  name text not null,
  minhngoc_slug text not null
);

create table if not exists public.draw_schedule (
  province_slug text not null references public.provinces (slug) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  primary key (province_slug, day_of_week)
);

comment on column public.draw_schedule.day_of_week is '0=Sunday … 6=Saturday (PostgreSQL DOW)';

create table if not exists public.lottery_results (
  id uuid primary key default gen_random_uuid(),
  province_slug text not null references public.provinces (slug),
  draw_date date not null,
  prizes jsonb not null,
  source_url text,
  scraped_at timestamptz not null default now(),
  unique (province_slug, draw_date)
);

create index if not exists lottery_results_lookup_idx
  on public.lottery_results (province_slug, draw_date);

-- Seed: 21 tỉnh Miền Nam
insert into public.provinces (slug, name, minhngoc_slug) values
  ('an-giang', 'An Giang', 'an-giang'),
  ('bac-lieu', 'Bạc Liêu', 'bac-lieu'),
  ('ben-tre', 'Bến Tre', 'ben-tre'),
  ('binh-duong', 'Bình Dương', 'binh-duong'),
  ('binh-phuoc', 'Bình Phước', 'binh-phuoc'),
  ('binh-thuan', 'Bình Thuận', 'binh-thuan'),
  ('ca-mau', 'Cà Mau', 'ca-mau'),
  ('can-tho', 'Cần Thơ', 'can-tho'),
  ('da-lat', 'Đà Lạt', 'da-lat'),
  ('dong-nai', 'Đồng Nai', 'dong-nai'),
  ('dong-thap', 'Đồng Tháp', 'dong-thap'),
  ('hau-giang', 'Hậu Giang', 'hau-giang'),
  ('kien-giang', 'Kiên Giang', 'kien-giang'),
  ('long-an', 'Long An', 'long-an'),
  ('soc-trang', 'Sóc Trăng', 'soc-trang'),
  ('tay-ninh', 'Tây Ninh', 'tay-ninh'),
  ('tien-giang', 'Tiền Giang', 'tien-giang'),
  ('tp-hcm', 'TP. Hồ Chí Minh', 'tp-hcm'),
  ('tra-vinh', 'Trà Vinh', 'tra-vinh'),
  ('vinh-long', 'Vĩnh Long', 'vinh-long'),
  ('vung-tau', 'Vũng Tàu', 'vung-tau')
on conflict (slug) do nothing;

-- Lịch quay: day_of_week 0=CN, 1=T2, 2=T3, 3=T4, 4=T5, 5=T6, 6=T7
insert into public.draw_schedule (province_slug, day_of_week) values
  -- Thứ 2
  ('tp-hcm', 1), ('dong-thap', 1), ('ca-mau', 1),
  -- Thứ 3
  ('ben-tre', 2), ('vung-tau', 2), ('bac-lieu', 2),
  -- Thứ 4
  ('dong-nai', 3), ('can-tho', 3), ('soc-trang', 3),
  -- Thứ 5
  ('tay-ninh', 4), ('an-giang', 4), ('binh-thuan', 4),
  -- Thứ 6
  ('vinh-long', 5), ('binh-duong', 5), ('tra-vinh', 5),
  -- Thứ 7
  ('tp-hcm', 6), ('long-an', 6), ('binh-phuoc', 6), ('hau-giang', 6),
  -- Chủ nhật
  ('tien-giang', 0), ('kien-giang', 0), ('da-lat', 0)
on conflict do nothing;
