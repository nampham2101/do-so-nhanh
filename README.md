# Đổ Số Nhanh

App web nhỏ dò vé xổ số kiến thiết **Miền Nam**: chụp ảnh vé → OCR tự động → kiểm tra trúng/trật.

## Tính năng (v1)

- Quét/chụp vé số, tự đọc số vé, ngày và tỉnh
- So khớp như dò vé thật (khớp đuôi)
- Hiển thị tên giải và tiền thưởng khi trúng
- Cache kết quả trên Supabase — scrape on-demand từ [minhngoc.net](https://www.minhngoc.net)

## Kiến trúc

| Thành phần | Công nghệ | Deploy |
|------------|-----------|--------|
| Web app | Vite + Vanilla JS, Tesseract.js | Netlify |
| API + DB | Supabase Edge Functions, PostgreSQL | Supabase |

## Cấu trúc repo

```
do-so-nhanh/
├── web/           # Frontend static
├── supabase/      # Migrations + Edge Functions
└── REQUIREMENTS.md
```

## Tài liệu

| File | Nội dung |
|------|----------|
| [REQUIREMENTS.md](./REQUIREMENTS.md) | Business spec v1 |
| [docs/BACKEND.md](./docs/BACKEND.md) | Backend implementation guide |
| [docs/API.md](./docs/API.md) | API contract JSON |
| [AGENTS.md](./AGENTS.md) | Hướng dẫn cho AI agent |
| `.cursor/rules/` | Code conventions (Cursor) |

## Setup (sẽ bổ sung khi implement)

### Yêu cầu

- Node.js 18+
- [Supabase CLI](https://supabase.com/docs/guides/cli)
- Tài khoản [Supabase](https://supabase.com) và [Netlify](https://netlify.com)

### Backend (Supabase)

```bash
# Tạo project mới trên supabase.com, rồi:
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
supabase functions deploy check-ticket
```

### Frontend (Netlify)

```bash
cd web
npm install
npm run dev        # local
npm run build      # build → dist/
```

Cấu hình biến môi trường trên Netlify — xem `.env.example`.

## License

Private / hobby project.
