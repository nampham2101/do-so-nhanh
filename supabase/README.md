# Supabase — Đổ Số Nhanh

Backend: PostgreSQL + Edge Function `check-ticket`.

## Trách nhiệm

- Cache kết quả xổ số `(province, date)`
- Scrape minhngoc.net on-demand
- So vé khớp đuôi, trả trúng/trật + giải + tiền thưởng

## Cấu trúc (sẽ có sau khi implement)

```
supabase/
├── config.toml
├── migrations/
│   └── 001_initial.sql
└── functions/
    └── check-ticket/
        └── index.ts
```

## Lệnh thường dùng

```bash
supabase start          # local dev
supabase db push        # apply migrations
supabase functions serve check-ticket
supabase functions deploy check-ticket
```
