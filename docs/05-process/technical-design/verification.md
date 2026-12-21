# Kiểm chứng T01 — khởi tạo mã nguồn

Ngày 2026-12-08. Phạm vi T01 trong [kế hoạch](plan.md), căn cứ chốt công nghệ và khởi tạo tại [DESIGN-TECHNICAL revision 1](design-draft.md#chốt-bản-nháp-và-tài-liệu-chính-thức). Thay đổi local chưa commit; không tạo tài nguyên hoặc deploy ra ngoài.

## Kết quả

| Kiểm tra | Kết quả |
|---|---|
| npm run check | Đạt: 14 files, 0 errors, 0 warnings, 0 hints |
| npm run build | Đạt: adapter Cloudflare, output server, dist/client và dist/server |
| npm run preview + npm run test:smoke | Đạt trên runtime adapter Cloudflare local 127.0.0.1:4321 |
| HTML 4 trang portfolio Việt–Anh | Đúng lang và nội dung HTML từ server; chưa có release nên HTTP 404, noindex, no-store |
| Trang quản trị Việt–Anh | HTTP 503, thông báo chưa sẵn sàng; không cấp quyền hoặc hiển thị dữ liệu quản trị |
| Điều hướng | / chuyển /vi/, /admin/ chuyển /admin/login/, locale không hỗ trợ trả 404 |
| Lockfile và bindings | Manifest khớp lockfile; config build không KV, Images, R2, D1 hoặc service ngoài |
| Docs và diff | Đường dẫn liên kết local hợp lệ, git diff --check đạt |

## Thay đổi chính

- Astro 7.4.14, React 19.3.1, TypeScript 6.0.3; adapter Cloudflare 14.4.10 và Wrangler 4.171.1; khóa phiên bản trong manifest/lockfile.
- Routes công khai song ngữ, trạng thái chưa xuất bản; React render thông báo quản trị; middleware cache/noindex và header cơ bản.
- Tắt Astro sessions, image passthrough để không tự provision KV/Images.
- Env mẫu không có khóa thật, ignore môi trường local/build; workflow CI typecheck/build.

## Giới hạn và bước tiếp

T01 chưa triển khai schema, RLS, xác thực, CRUD, dịch, xuất bản hoặc chatbot; chưa xác minh tài khoản Cloudflare/Supabase thật. Giao diện trạng thái không phải bản thiết kế cuối của hai portfolio. HTTP 404/503 là hành vi có chủ đích khi chưa có dữ liệu/quyền, không phải hệ thống quản trị hoàn chỉnh.

Đã dừng server preview sau kiểm tra. Chạy lại bằng npm run dev hoặc npm run preview. Kiểm tra mất nhiều thời gian khởi động lần đầu trên Windows; kiểm chứng sau cùng chạy ngoài sandbox để công cụ native hoạt động. Lần kiểm tra bị ngắt trước khi có kết quả không được tính là pass; kết quả pass nêu trên đến từ lần kiểm tra hoàn tất.

T02 tiếp theo: review schema/RPC và các trường nội dung trước khi tạo migration; cần database local thật để kiểm chứng quyền và giao dịch. Không tự nâng cấp dịch vụ hoặc cấp quyền truy cập cloud.
