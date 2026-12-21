# Kiểm chứng quản lý nội dung

## Căn cứ và mốc đã kiểm tra

Ngày 2026-12-08, [kế hoạch](plan.md). Mã local chưa commit. Chưa có project Supabase hoặc .dev.vars thật. Không mở Chrome theo lựa chọn người dùng.

## Kết quả

| Tiêu chí | Phương pháp hoặc lệnh | Kết quả thực tế | Bằng chứng |
|---|---|---|---|
| Whitelist/limits/links | npm run test:content | Đạt | Tests chặn spoof owner/published, loại sai, title/body sai, link không HTTPS/credential/file, ảnh thiếu alt |
| HTTP parsing và error mapping | npm run test:content | Đạt | MIME/JSON/body size, SQLSTATE -> 409/403/503 không lộ backend message |
| RPC arguments | npm run test:content | Đạt với stub SDK | Giữ nguyên item/expected revision, dùng đúng save_content_revision và review_english_translation |
| Render React | npm run test:content | Đạt | Editor song ngữ, lỗi tải không thành dữ liệu rỗng giả, tiêu đề có HTML được escape |
| Tổng kiểm thử content | npm run test:content | 9/9 đạt | Tests render dùng config JSX riêng; đã sửa lỗi cấu hình runner trước khi đạt |
| Auth/SQL/typecheck/build | npm scripts tương ứng | Đạt: auth 6/6, SQL 15/15, Astro 26 files không lỗi/cảnh báo/hint, Cloudflare build đạt | npm run test:auth; npm run test:db; npm run check; npm run build |
| HTTP private API | Preview local | Đạt: GET/POST quản lý cùng origin khi thiếu config trả 503 private/no-store; POST cross-origin trả 403; admin không phiên chuyển về login | npm run test:smoke |

## Review và bàn giao

Đây là nền editor nháp, không phải toàn bộ M05 hoặc quản lý đã hoạt động trên cloud. Chưa nghiệm thu CRUD qua Supabase thật, Google OAuth, thao tác nhập/gửi form trong browser, layout/touch/iPad hay các trường riêng từng loại. Trường chung title/summary/body theo migration T02; dữ liệu hiển thị luôn từ DB, không seed hồ sơ thật.

Phụ thuộc để kết nối thật: tạo project Free, áp dụng migration lên project mới, cấu hình URL/publishable key, tạo/kiểm tra một owner và provider Google. Xem [hướng dẫn thiết lập](../../00-getting-started/02-supabase-free-setup.md). Không tự mở trả phí hoặc tạo tài khoản.

Tổng cộng 30 test local đạt (9 content/render, 6 auth, 15 SQL); HTTP smoke, liên kết docs và git diff --check đạt. Không có nghiệm thu Supabase cloud hoặc giao diện tương tác/thiết bị thật. Preview local đang chạy trên 127.0.0.1:4321; không có đường vào quản lý nếu thiếu cấu hình/owner.
