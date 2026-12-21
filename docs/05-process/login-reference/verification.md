# Kiểm chứng giao diện và đăng nhập

Ngày 2026-12-08, theo [phạm vi giao diện đăng nhập](design-draft.md).

- npm run test:auth: 6/6 đạt. Kiểm tra strict Origin, cấu hình không hợp lệ, locale, signed-in không phải owner, user/token thiếu hoặc lỗi, lookup database lỗi và trường hợp owner hợp lệ. Kiểm thử SDK-boundary dùng stub, không phải Supabase/OAuth thật.
- npm run check: 21 files, 0 errors, 0 warnings, 0 hints.
- npm run build: đạt trên adapter Cloudflare, có bundle React client và server.
- npm run preview + npm run test:smoke: đạt trên localhost. Portfolio chưa xuất bản vẫn 404; login Việt/Anh HTTP 200 có form SSR, admin không phiên chuyển về login, cross-origin POST password/Google/logout đều 403; password POST cùng origin khi thiếu cấu hình trả 503; callback không code bỏ qua next URL ngoài và chỉ chuyển về login. Hai ảnh tham chiếu trả HTTP 200 và Content-Type image/jpeg.
- Kiểm tra trực quan: chưa thực hiện. Auto-review chặn binding cửa sổ Chrome đang mở trang không liên quan; công cụ tạo phiên Chrome riêng báo browser không khả dụng. Người dùng chọn “Chỉ kiểm tra mã và HTTP”; không thao tác trên Chrome và không tuyên bố đã kiểm tra screenshot/responsive bằng trình duyệt.

Chưa có cấu hình Supabase thật; không thử đăng nhập Google/email production, không áp dụng migration cloud, không tạo tài khoản hoặc bật billing. SDK SSR/JS được khóa phiên bản trong package-lock.json. Không có secrets từ repo tham chiếu được đọc hoặc chuyển sang repo mới.
