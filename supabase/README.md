# Supabase — Đổ Số Nhanh

Backend: PostgreSQL + Edge Function `check-ticket`.

## Docs

- [docs/BACKEND.md](../docs/BACKEND.md) — implementation guide
- [docs/API.md](../docs/API.md) — API contract
- [AGENTS.md](../AGENTS.md) — AI agent workflow

## Cấu trúc

```
supabase/
├── config.toml
├── migrations/
│   └── 20260608000000_initial.sql
└── functions/
    ├── deno.json
    ├── check-ticket/
    │   └── index.ts
    └── _shared/
        ├── types.ts, prizes.ts, validator.ts, matcher.ts
        ├── schedule.ts, db.ts, cors.ts
        └── scraper/
            ├── minhngoc.ts, parser.ts, parser.test.ts
            └── __fixtures__/
```

## Setup local

```bash
# Cài Supabase CLI: https://supabase.com/docs/guides/cli
supabase start
supabase db reset

cp supabase/.env.local.example supabase/.env.local
# Điền SUPABASE_SERVICE_ROLE_KEY từ: supabase status

supabase functions serve check-ticket --env-file supabase/.env.local
```

## Test

```bash
cd supabase/functions
deno test _shared/ --allow-read

# Smoke test API
chmod +x ../../scripts/curl-check-ticket.sh
../../scripts/curl-check-ticket.sh
```

## Deploy

```bash
supabase link --project-ref <your-ref>
supabase db push
supabase secrets set ALLOWED_ORIGINS=https://your-app.netlify.app
supabase functions deploy check-ticket
```

## TODO implement

- [ ] `scraper/parser.ts` — parse HTML minhngoc (dùng fixtures)
- [ ] `scraper/minhngoc.ts` — resolve URL theo ngày cụ thể
- [ ] Rate limit (optional)
