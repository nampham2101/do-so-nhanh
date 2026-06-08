# Agent guide — Đổ Số Nhanh

Hướng dẫn cho AI agent khi implement project này.

## Đọc trước khi code

1. [REQUIREMENTS.md](./REQUIREMENTS.md) — business spec, nguồn sự thật
2. [docs/BACKEND.md](./docs/BACKEND.md) — cấu trúc backend, thứ tự implement
3. [docs/API.md](./docs/API.md) — contract JSON
4. `.cursor/rules/` — conventions theo từng loại file

## Phạm vi task

| Task | Được sửa | Không sửa |
|------|----------|------------|
| Backend only | `supabase/**`, `docs/API.md`, `scripts/` | `web/**` |
| Frontend only | `web/**` | `supabase/functions/**` (trừ khi đổi contract) |
| Full stack | Cả hai | — |

## Thứ tự implement backend

```
1. migrations/     → schema + seed
2. _shared/types.ts, prizes.ts, schedule.ts
3. _shared/validator.ts, matcher.ts
4. _shared/scraper/ → parser + minhngoc (dùng __fixtures__)
5. _shared/db.ts
6. functions/check-ticket/index.ts → wire handler
7. scripts/curl-check-ticket.sh → smoke test
```

## Quy tắc bắt buộc

- Timezone: `Asia/Ho_Chi_Minh` cho mọi so sánh ngày
- Không expose `prizes` full qua API response
- Chỉ cache KQ khi scrape **đủ giải**
- Message user-facing: **tiếng Việt**
- On-demand scrape only — **không cron** trong v1
- Miền Nam only — 21 tỉnh trong seed

## Test parser

```bash
cd supabase/functions
deno test _shared/scraper/parser.test.ts --allow-read
```

Thêm HTML fixture vào `_shared/scraper/__fixtures__/` trước khi viết parser.

## Deploy checklist

- [ ] `supabase db push`
- [ ] `supabase functions deploy check-ticket`
- [ ] CORS: Netlify domain + localhost
- [ ] Không commit `.env` / service role key

## Prompt mẫu

> Implement backend theo REQUIREMENTS.md, docs/BACKEND.md và .cursor/rules.
> Bắt đầu từ migrations, rồi _shared modules, rồi check-ticket handler.
> Viết parser test với fixtures trước khi deploy.
