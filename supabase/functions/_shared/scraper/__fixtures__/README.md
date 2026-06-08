# Scraper fixtures

HTML mẫu từ minhngoc.net để test `parser.ts` offline.

## Cách thêm fixture

1. Mở trang tỉnh trên minhngoc, vd:  
   `https://www.minhngoc.net/xo-so-mien-nam/tp-hcm.html`
2. Chọn đúng ngày cần test (View Source hoặc Save Page)
3. Lưu file: `tp-hcm-2026-06-06.html`
4. Tạo expected JSON trong `expected/tp-hcm-2026-06-06.json`:

```json
{
  "draw_date": "2026-06-06",
  "prizes": {
    "giai_tam": ["95"],
    "giai_bay": ["702"],
    "giai_sau": ["6437", "6986", "3001"],
    "giai_nam": ["5326"],
    "giai_tu": ["43852", "80668", "99881", "93594", "95461", "98404", "69356"],
    "giai_ba": ["13453", "59076"],
    "giai_nhi": ["53172"],
    "giai_nhat": ["17895"],
    "giai_dac_biet": ["094580"]
  }
}
```

5. Uncomment test trong `parser.test.ts`
6. Chạy: `deno test _shared/scraper/parser.test.ts --allow-read`

## Files gợi ý

| File | Mục đích |
|------|----------|
| `tp-hcm-2026-06-06.html` | KQ đầy đủ |
| `tp-hcm-drawing.html` | Đang quay (thiếu giải) |
| `expected/*.json` | Kết quả parse mong đợi |
