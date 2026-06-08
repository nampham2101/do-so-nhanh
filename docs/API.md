# API — check-ticket

Contract cho Edge Function `check-ticket`. Business rules: [REQUIREMENTS.md](../REQUIREMENTS.md).

## Endpoint

```
POST /functions/v1/check-ticket
Content-Type: application/json
```

Local: `http://127.0.0.1:54321/functions/v1/check-ticket`

## Request

```json
{
  "province": "tp-hcm",
  "date": "2026-06-06",
  "ticket": "123456"
}
```

| Field | Type | Rules |
|-------|------|-------|
| `province` | string | Slug minhngoc, 1 trong 21 tỉnh MN |
| `date` | string | `YYYY-MM-DD`, ngày in trên vé; quá khứ OK; tương lai → `invalid_date` |
| `ticket` | string | Đúng 6 chữ số, leading zero giữ nguyên |

## Response shape

Mọi response có `status`. HTTP status code:

| HTTP | Khi |
|------|-----|
| 200 | `win`, `lose`, `drawing`, `pending`, `not_scheduled`, `not_found`, `invalid_date` |
| 400 | Body invalid / thiếu field |
| 405 | Không phải POST |
| 429 | Rate limit |
| 500 | `error` không mong đợi |

## Status values

### `win`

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

### `lose`

```json
{
  "status": "lose",
  "province": "tp-hcm",
  "date": "2026-06-06",
  "ticket": "123456"
}
```

### `drawing`

```json
{
  "status": "drawing",
  "message": "Đang quay số, vui lòng thử lại sau vài phút",
  "retry_after_seconds": 60
}
```

### `pending`

```json
{
  "status": "pending",
  "message": "Chưa có kết quả cho ngày này"
}
```

### `not_scheduled`

```json
{
  "status": "not_scheduled",
  "message": "TP. Hồ Chí Minh không quay vào ngày 2026-06-08"
}
```

### `not_found`

```json
{
  "status": "not_found",
  "message": "Không tìm thấy kết quả cho ngày này"
}
```

### `invalid_date`

```json
{
  "status": "invalid_date",
  "message": "Ngày trên vé không hợp lệ hoặc chưa đến ngày quay"
}
```

### `error`

```json
{
  "status": "error",
  "message": "Không lấy được kết quả từ nguồn"
}
```

## Prize keys

| `prize` | `prize_label` | `prize_amount` (VND) |
|---------|---------------|----------------------|
| `giai_tam` | Giải tám | 100000 |
| `giai_bay` | Giải bảy | 200000 |
| `giai_sau` | Giải sáu | 400000 |
| `giai_nam` | Giải năm | 1000000 |
| `giai_tu` | Giải tư | 3000000 |
| `giai_ba` | Giải ba | 10000000 |
| `giai_nhi` | Giải nhì | 15000000 |
| `giai_nhat` | Giải nhất | 30000000 |
| `giai_dac_biet` | Giải đặc biệt | 2000000000 |

## CORS

```
Access-Control-Allow-Origin: <Netlify domain | localhost>
Access-Control-Allow-Methods: POST, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
```

Preflight `OPTIONS` → 204 với CORS headers.

## Examples

```bash
# Local
curl -s -X POST http://127.0.0.1:54321/functions/v1/check-ticket \
  -H "Content-Type: application/json" \
  -d '{"province":"tp-hcm","date":"2026-06-06","ticket":"123456"}' | jq

# Production
curl -s -X POST "$SUPABASE_URL/functions/v1/check-ticket" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -d '{"province":"tp-hcm","date":"2026-06-06","ticket":"123456"}' | jq
```

## Không expose qua API

- Full `prizes` jsonb từ DB
- `source_url`, `scraped_at` (internal only)
