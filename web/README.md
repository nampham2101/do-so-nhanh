# Web — Đổ Số Nhanh

Static web app (Vite + Vanilla JS) deploy lên Netlify.

## Trách nhiệm

- Chụp/chọn ảnh vé số
- OCR (Tesseract.js): số 6 chữ số, ngày, tỉnh
- Gọi Supabase Edge Function `check-ticket`
- Hiển thị kết quả; poll khi `status: drawing`

## Env

Copy `.env.example` từ root → `web/.env` và điền Supabase credentials.

## Scripts (sẽ có sau khi scaffold)

```bash
npm install
npm run dev
npm run build
```
