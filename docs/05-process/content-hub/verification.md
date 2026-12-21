---
id: VERIFY-CONTENT-HUB
revision: 1
status: approved
updated: '2026-12-17'
---

# Kiểm chứng thay đổi CMS trung tâm

## Căn cứ và mốc đã kiểm tra

Phạm vi theo [DESIGN-CONTENT-HUB r1](design-draft.md), căn cứ duyệt trong D01. Kết quả dưới đây là local; không suy ra cloud đã migrate hoặc các website riêng đã được xây dựng.

## Kết quả

| Kiểm tra | Kết quả |
|---|---|
| Astro/TypeScript | 0 errors, 0 warnings, 0 hints |
| Build Cloudflare | Hoàn thành; sandbox không cho ghi logfile Wrangler ngoài workspace, không ảnh hưởng artifact build |
| Database PGlite | 16 kiểm thử đạt: hai migrations, quyền, bất biến revision, chọn đích, giao dịch, retry, cấu hình website và token preview |
| Content/dashboard/render | 14 kiểm thử đạt |
| Chính sách xác thực | 6 kiểm thử đạt |
| Delivery/URL/CORS | 2 kiểm thử đạt |
| HTTP localhost:4397 | Login VI/EN, redirect root/admin, owner gate, same-origin, route portfolio cũ 404, API mã/ngôn ngữ sai, preview token sai và private admin API đều đạt |
| Liên kết tài liệu thiết kế/hợp đồng mới | Đích tệp tồn tại |

Token thử nghiệm không cấp quyền ghi, không cho anon tạo token, không cho đọc bảng token; token sai/hết hạn không trả dữ liệu. Snapshot preview giữ nguyên dù draft sau đó thay đổi. Dữ liệu và bản xuất bản ban đầu không bị ghi đè bởi migration bổ sung. Tests dùng role/auth fixture local, không kiểm chứng Supabase JWT/PostgREST trên cloud.

Server tạm do agent khởi động tại 4397 đã được dừng sau kiểm tra. Không giữ dev/preview server cho lần kiểm tra này.

## Review và bàn giao

Tự kiểm tra bằng mã, PostgreSQL nhúng và HTTP; chưa có review độc lập hoặc kiểm thử giao diện trình duyệt. Các lệnh: `node node_modules/astro/bin/astro.mjs check`, `node node_modules/astro/bin/astro.mjs build`, `node --test tests/database.test.mjs tests/auth.test.mjs`, `node node_modules/tsx/dist/cli.mjs --tsconfig tests/tsconfig.json --test tests/delivery.test.ts tests/dashboard.test.tsx tests/content.test.mjs tests/manager-render.test.tsx`, `node scripts/smoke.mjs` với SMOKE_BASE_URL cổng 4397.

### Còn cần ở môi trường thật

- Áp dụng migration bổ sung 202612170001_content_hub.sql lên Supabase đã có migration ban đầu; chưa thực hiện trong lần sửa mã này.
- Tạo từng repo portfolio, tích hợp API/preview v1, cấu hình URL HTTPS thực tế; chưa tạo repo hoặc deploy.
- Kiểm tra đăng nhập, cập nhật cấu hình, preview xuyên domain và xuất bản qua Supabase thật; review responsive/SEO/giao diện tại từng repo website.
