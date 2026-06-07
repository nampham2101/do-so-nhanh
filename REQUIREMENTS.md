# Requirements — Đổ Số Nhanh

> Project spec v1 — tổng hợp từ thảo luận requirements.  
> Cập nhật: 2026-06-08

## 1. Tổng quan

| Mục | Mô tả |
|-----|--------|
| **Tên project** | `do-so-nhanh` |
| **Mục đích** | App làm chơi, vài người bạn dò vé xổ số kiến thiết Miền Nam |
| **Nguồn kết quả** | [minhngoc.net](https://www.minhngoc.net) — scrape on-demand |
| **Deploy** | Web: **Netlify** · Backend: **Supabase** (project tạo mới khi implement) |
| **Phạm vi v1** | Miền Nam · 1 vé/request · Backend API + Web app |

## 2. User flow

```
User chụp ảnh vé
    → OCR trên browser (tự động, không form sửa tay)
    → Đọc: số vé (6 chữ số) + ngày in trên vé + tỉnh
    → Gửi API tự động
    → Hiển thị: trúng/trật (+ tên giải + tiền thưởng nếu trúng)
```

Nếu OCR không đọc được đủ dữ liệu → thông báo **chụp lại** (không có màn hình sửa số/ngày/tỉnh thủ công).

```mermaid
flowchart TD
    A[Chụp ảnh vé] --> B[OCR trên browser]
    B --> C{Đủ số + ngày + tỉnh?}
    C -->|Không| R[Thông báo chụp lại]
    R --> A
    C -->|Có| D[Gọi API check-ticket]
    D --> E{status}
    E -->|win| F[Giải + tiền thưởng]
    E -->|lose| G[Trật]
    E -->|drawing| H[Đang quay — poll 60s]
    E -->|not_scheduled| I[Tỉnh không quay ngày đó]
    E -->|not_found| J[Không có KQ ngày đó]
    E -->|invalid_date| K[Ngày không hợp lệ]
```

## 3. Kiến trúc

```mermaid
flowchart LR
    U[Browser] --> N[Netlify - static web]
    N --> F[Supabase Edge Function]
    F --> DB[(PostgreSQL)]
    F --> M[minhngoc.net]
```

### Cấu trúc monorepo

```
do-so-nhanh/
├── web/                 # Static web (Vite) → Netlify
├── supabase/
│   ├── migrations/      # Schema, seed
│   └── functions/
│       └── check-ticket/
├── REQUIREMENTS.md
└── README.md
```

## 4. Backend API

### Endpoint

```
POST /functions/v1/check-ticket
Content-Type: application/json
```

### Request

```json
{
  "province": "tp-hcm",
  "date": "2026-06-06",
  "ticket": "123456"
}
```

| Field | Quy tắc |
|-------|---------|
| `province` | Slug khớp minhngoc.net (vd: `tp-hcm`, `dong-nai`, `da-lat`) |
| `date` | `YYYY-MM-DD` — **ngày in trên vé** (OCR đọc được), không cố định hôm nay |
| `ticket` | Đúng **6 chữ số**, giữ leading zero (vd: `012345`) |

### Validate ngày

| Ngày trên vé | Xử lý |
|--------------|--------|
| Quá khứ | Hợp lệ — scrape/cache KQ ngày đó |
| Hôm nay (VN, `Asia/Ho_Chi_Minh`) | Hợp lệ — có thể `drawing` nếu đang quay |
| Tương lai | `invalid_date` |

### Response — trúng

```json
{
  "status": "win",
  "province": "tp-hcm",
  "province_label": "TP. Hồ Chí Minh",
  "date": "2026-06-06",
  "ticket": "123456",
  "prize": "giai_nhat",
  "prize_label": "Giải nhất",
  "prize_amount": 30000000,
  "prize_amount_label": "30 triệu"
}
```

### Response — trật

```json
{
  "status": "lose",
  "province": "tp-hcm",
  "date": "2026-06-06",
  "ticket": "123456"
}
```

### Response — các trạng thái khác

| status | Khi nào |
|--------|---------|
| `drawing` | `date` = hôm nay, trong khung quay MN (~16:10–16:45), KQ chưa đủ |
| `pending` | Chưa có KQ, ngoài giờ quay nhưng nguồn chưa cập nhật |
| `not_scheduled` | Tỉnh không quay vào ngày đó (theo lịch MN) |
| `not_found` | Nguồn không có KQ cho ngày đó |
| `invalid_date` | Format sai hoặc ngày tương lai |
| `error` | Scrape lỗi / nguồn down |

`drawing` kèm `retry_after_seconds: 60` — client tự poll.

### Logic so vé (khớp đuôi — dò như vé thật)

Vé 6 chữ số; so **suffix** với từng số trúng:

| Giải | Độ dài số trúng | Cách so |
|------|-----------------|---------|
| Tám | 2 | 2 số cuối vé |
| Bảy | 3 | 3 số cuối |
| Sáu | 4 | 4 số cuối |
| Năm | 4 | 4 số cuối |
| Tư | 5 | 5 số cuối |
| Ba | 5 | 5 số cuối |
| Nhì | 5 | 5 số cuối |
| Nhất | 5 | 5 số cuối |
| Đặc biệt | 6 | Khớp đủ 6 số |

Trúng nhiều giải → trả **giải cao nhất** (ĐB > nhất > nhì > … > tám).

### Tiền thưởng Miền Nam (cố định)

| Giải | `prize` key | VND |
|------|-------------|-----|
| Tám | `giai_tam` | 100.000 |
| Bảy | `giai_bay` | 200.000 |
| Sáu | `giai_sau` | 400.000 |
| Năm | `giai_nam` | 1.000.000 |
| Tư | `giai_tu` | 3.000.000 |
| Ba | `giai_ba` | 10.000.000 |
| Nhì | `giai_nhi` | 15.000.000 |
| Nhất | `giai_nhat` | 30.000.000 |
| Đặc biệt | `giai_dac_biet` | 2.000.000.000 |

### Luồng xử lý backend

1. Validate input (slug, 6 số, date hợp lệ, không tương lai)
2. Kiểm tra lịch quay MN theo **thứ của `date`** → `not_scheduled` nếu tỉnh không quay
3. Có cache đầy đủ trong DB `(province, date)` → so vé
4. Chưa có cache:
   - `date` = hôm nay + đang quay + KQ chưa đủ → `drawing`, **không cache** KQ dở
   - Ngược lại → scrape minhngoc theo ngày → cache nếu đủ → so vé
5. Scrape không ra KQ → `not_found`

### Scrape

- URL tỉnh: `https://www.minhngoc.net/xo-so-mien-nam/{slug}.html`
- Phải lấy KQ **theo ngày cụ thể** (không chỉ trang mới nhất)
- Chỉ lưu DB khi **đủ giải** (không còn ô trống / `-`)
- Lưu `source_url`, `scraped_at` để debug

### Crawl strategy

- **On-demand only** — không cron trong v1
- Cache DB — lần sau cùng `(province, date)` không scrape lại
- Lần đầu có thể chậm 3–8 giây

### Bảo mật

- App dùng riêng, vài người bạn
- CORS: chỉ domain Netlify + `localhost`
- Rate limit nhẹ (~30 req/phút/IP)
- Không Auth / đăng nhập trong v1
- API URL vẫn public về mặt kỹ thuật — CORS + rate limit là đủ cho v1

## 5. Database (Supabase PostgreSQL)

### Bảng

**`provinces`**
- `slug` — `tp-hcm`
- `name` — `TP. Hồ Chí Minh`
- `minhngoc_slug` — path trên minhngoc

**`draw_schedule`**
- `province_slug`
- `day_of_week` — 0=Chủ nhật, 1=Thứ hai, …, 6=Thứ bảy

**`lottery_results`** (nội bộ, không expose qua API)
- `province_slug`
- `draw_date` — `date`
- `prizes` — `jsonb` full giải
- `source_url`, `scraped_at`
- Unique: `(province_slug, draw_date)`

### Lịch quay Miền Nam (21 tỉnh)

| Thứ | Tỉnh quay |
|-----|-----------|
| Thứ 2 | TP. HCM, Đồng Tháp, Cà Mau |
| Thứ 3 | Bến Tre, Vũng Tàu, Bạc Liêu |
| Thứ 4 | Đồng Nai, Cần Thơ, Sóc Trăng |
| Thứ 5 | Tây Ninh, An Giang, Bình Thuận |
| Thứ 6 | Vĩnh Long, Bình Dương, Trà Vinh |
| Thứ 7 | TP. HCM, Long An, Bình Phước, Hậu Giang |
| Chủ nhật | Tiền Giang, Kiên Giang, Đà Lạt |

### Slug tỉnh (minhngoc)

| Tỉnh | Slug |
|------|------|
| An Giang | `an-giang` |
| Bạc Liêu | `bac-lieu` |
| Bến Tre | `ben-tre` |
| Bình Dương | `binh-duong` |
| Bình Phước | `binh-phuoc` |
| Bình Thuận | `binh-thuan` |
| Cà Mau | `ca-mau` |
| Cần Thơ | `can-tho` |
| Đà Lạt | `da-lat` |
| Đồng Nai | `dong-nai` |
| Đồng Tháp | `dong-thap` |
| Hậu Giang | `hau-giang` |
| Kiên Giang | `kien-giang` |
| Long An | `long-an` |
| Sóc Trăng | `soc-trang` |
| Tây Ninh | `tay-ninh` |
| Tiền Giang | `tien-giang` |
| TP. HCM | `tp-hcm` |
| Trà Vinh | `tra-vinh` |
| Vĩnh Long | `vinh-long` |
| Vũng Tàu | `vung-tau` |

## 6. Web app

### Stack đề xuất

| Layer | Công nghệ |
|-------|-----------|
| Build | Vite + Vanilla JS (static) |
| OCR | Tesseract.js (chạy trên browser) |
| Deploy | Netlify |
| API | Supabase Edge Function URL |

### Tính năng v1

| Có | Không (v1) |
|----|------------|
| Chụp ảnh / chọn từ gallery | Form sửa số/ngày/tỉnh thủ công |
| OCR → gọi API tự động | Đăng nhập / tài khoản |
| Kết quả trúng/trật + giải + tiền | Lịch sử dò vé |
| Poll khi `drawing` | Push notification |
| Hướng dẫn chụp vé | Full bảng giải |
| Màn “chụp lại” khi OCR fail | Cron |
| | Miền Trung / Bắc |
| | Nhiều vé một request |
| | Fallback site scrape khác |

### OCR

- Đọc từ ảnh vé: **6 chữ số**, **ngày**, **tên tỉnh**
- Chuẩn hóa ngày → `YYYY-MM-DD`
- Map tên tỉnh → slug (nhiều biến thể: `TP.HCM`, `Hồ Chí Minh`, `XSHCM`, …)
- Validate trước khi gọi API; fail → “Chụp lại”
- Gợi ý UX: đủ sáng, vé thẳng, đủ 4 góc

### Env (Netlify)

```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

## 7. Out of scope v1

- Cron tự crawl
- Miền Trung, Miền Bắc
- Nhiều vé / request
- Đăng nhập
- Hiển thị full bảng giải công khai
- Fallback khi minhngoc down / đổi layout
- OCR 100% chính xác (chỉ retry chụp ảnh)

## 8. Deliverables

### Backend
- [ ] SQL migrations + seed provinces + draw_schedule
- [ ] Edge Function `check-ticket`
- [ ] Scraper + parser minhngoc
- [ ] Logic so vé khớp đuôi + tiền thưởng

### Web
- [ ] UI chụp ảnh
- [ ] OCR + parse + gọi API
- [ ] Hiển thị kết quả + poll `drawing`

### Docs & ops
- [ ] README hướng dẫn setup Supabase + deploy Netlify
- [x] REQUIREMENTS.md

## 9. Ghi chú vận hành

- **Supabase Free tier** đủ cho app chơi + vài bạn (on-demand scrape + cache)
- Project Supabase **pause sau 1 tuần không hoạt động** — cần truy cập hoặc có traffic
- Message API: **tiếng Việt**
- Tên miền Netlify cần khai báo trong CORS Supabase Edge Function
