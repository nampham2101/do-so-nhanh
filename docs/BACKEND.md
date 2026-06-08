# Backend implementation guide

> Chi tiết **cách** implement. Business rules: [REQUIREMENTS.md](../REQUIREMENTS.md). API contract: [API.md](./API.md).

## Stack

| Layer | Tech |
|-------|------|
| Runtime | Deno (Supabase Edge Functions) |
| Language | TypeScript |
| Database | Supabase PostgreSQL |
| HTTP client | `fetch` (scrape minhngoc.net) |
| HTML parse | `deno_dom` hoặc `cheerio` (esm.sh) |

## Folder structure

```
supabase/
├── config.toml
├── seed.sql                    # optional: chạy tay sau migrate
├── migrations/
│   └── 20260608000000_initial.sql
└── functions/
    ├── deno.json
    ├── check-ticket/
    │   └── index.ts            # HTTP entry — handler mỏng
    └── _shared/
        ├── types.ts            # Request/response types, PrizeKey, Status
        ├── prizes.ts           # PRIZE_CONFIG, getPrizeInfo()
        ├── schedule.ts         # isProvinceScheduled(slug, date)
        ├── validator.ts        # validateCheckTicketRequest()
        ├── matcher.ts          # matchTicket(prizes, ticket) → win | null
        ├── db.ts               # getCachedResult(), saveResult()
        ├── cors.ts             # CORS headers
        ├── rate-limit.ts       # optional in-memory / simple limit
        └── scraper/
            ├── minhngoc.ts     # fetchHtml(slug, date)
            ├── parser.ts       # parsePrizes(html, date) → Prizes | incomplete
            ├── parser.test.ts
            └── __fixtures__/
                ├── README.md
                └── expected/
```

## Module responsibilities

### `check-ticket/index.ts`

- Parse POST body
- Gọi `validator` → 400 nếu invalid
- Gọi `schedule` → `not_scheduled`
- Gọi `db.getCachedResult` → nếu có, `matcher` → response
- Nếu chưa cache: `scraper` → nếu incomplete + đang quay → `drawing`
- Nếu đủ: `db.saveResult` → `matcher` → response
- Set CORS headers mọi response

### `validator.ts`

- `province`: non-empty slug, known province
- `date`: `YYYY-MM-DD`, parse được, **không tương lai** (VN timezone)
- `ticket`: exactly 6 digits (`/^\d{6}$/`)

### `schedule.ts`

- `day_of_week`: 0=CN … 6=T7 (khớp PostgreSQL `EXTRACT(DOW FROM date)`)
- Query `draw_schedule` hoặc constant map từ seed

### `matcher.ts`

- Suffix match theo bảng trong REQUIREMENTS §4
- Thứ tự ưu tiên giải: `giai_dac_biet` > `giai_nhat` > … > `giai_tam`
- Return `{ prize, prize_label, prize_amount, prize_amount_label }` hoặc `null` (lose)

### `scraper/minhngoc.ts`

- Base URL: `https://www.minhngoc.net/xo-so-mien-nam/{slug}.html`
- Phải resolve KQ **đúng ngày** — verify URL/query khi implement
- User-Agent hợp lý, timeout ~10s

### `scraper/parser.ts`

- Input: HTML string + expected `draw_date`
- Output: `Prizes` object hoặc `{ incomplete: true }`
- `isComplete(prizes)`: không còn `-`, empty, placeholder
- **Viết test trước** với fixtures

### `db.ts`

- Dùng `SUPABASE_SERVICE_ROLE_KEY` (không anon key)
- `lottery_results.prizes` — jsonb, không public qua RLS

## Database schema

Xem `migrations/20260608000000_initial.sql`.

```sql
provinces (slug PK, name, minhngoc_slug)
draw_schedule (province_slug, day_of_week) — composite unique
lottery_results (id, province_slug, draw_date, prizes, source_url, scraped_at)
  UNIQUE (province_slug, draw_date)
```

## Drawing window (Miền Nam)

- Khung quay: **16:10 – 16:45** `Asia/Ho_Chi_Minh`
- Chỉ áp `drawing` khi `date === todayVN` và trong khung quay
- Không cache kết quả incomplete

## Environment variables

| Var | Where | Purpose |
|-----|-------|---------|
| `SUPABASE_URL` | Edge Function (auto) | DB client |
| `SUPABASE_SERVICE_ROLE_KEY` | Edge Function (secret) | Write cache |
| `ALLOWED_ORIGINS` | Edge Function (optional) | CORS, comma-separated |

## Implement order

1. **Migration** — chạy `supabase db push`, verify seed 21 tỉnh
2. **types + prizes** — enum status, prize config
3. **matcher + validator** — unit test thuần (không network)
4. **parser** — fixture test
5. **minhngoc fetch** — integration thủ công
6. **db layer**
7. **index.ts** — end-to-end
8. **curl script** — smoke test

## Local dev

```bash
supabase start
supabase db reset          # migrate + seed
supabase functions serve check-ticket --env-file supabase/.env.local
```

`supabase/.env.local` (gitignored):

```
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_SERVICE_ROLE_KEY=<from supabase status>
```

## Out of scope (không implement)

- Cron / pg_cron
- Miền Trung / Bắc
- Auth / JWT
- Expose full prize table trong API
- Fallback scraper site khác
