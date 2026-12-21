---
id: SETUP-SUPABASE-FREE
revision: 1
type: guide
status: draft
updated: '2026-12-08'
---

# Thiết lập Supabase Free cho dự án

## Trạng thái hiện tại

Người dùng xác nhận ngày 2026-12-08: chưa có project Supabase. Repo chỉ có `.env.example` và `.dev.vars.example`, chưa có cấu hình thật hoặc owner đã bootstrap. Migration/RLS/RPC đã kiểm thử PostgreSQL nhúng; mã đăng nhập và quản lý đang chuẩn bị để kết nối. Không coi database cloud đã tạo, migration đã áp dụng hay Google OAuth đã chạy end-to-end.

## 1. Tạo project miễn phí

Đăng nhập Supabase Dashboard bằng tài khoản của bạn, tạo organization/project dùng **Free**, đặt tên `portfolio-teacher` và chọn region phù hợp với người dùng. Tự đặt mật khẩu database và lưu riêng; mật khẩu này không phải mật khẩu đăng nhập website. Không chọn gói Pro/trial chuyển trả phí, không bật add-on trả phí.

Gói Free hiện được niêm yết 0 USD/tháng, database 500 MB và có thể pause sau một tuần ít hoạt động. Không dùng Storage vì ảnh/PDF/video đều là link ngoài. [Bảng giá chính thức](https://supabase.com/pricing).

## 2. Điền kết nối local

Trong project Supabase, lấy **Project URL** và **Publishable key** từ Connect panel/API keys. Không lấy secret key hoặc service-role key. [Hướng dẫn lấy URL/key](https://supabase.com/docs/guides/getting-started/quickstarts/reactjs).

Copy `.dev.vars.example` ở gốc repo thành `.dev.vars`, điền trên máy của bạn:

```dotenv
SUPABASE_URL=https://<PROJECT_REF>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<PUBLISHABLE_KEY>
```

Các placeholder cần thay bằng giá trị thật. Không gửi mật khẩu database, secret key hoặc service-role key trong chat. `.dev.vars` đã được Git bỏ qua. Restart server local khi thay cấu hình. Không thêm tiền tố PUBLIC/VITE cho tên biến của dự án này; mã đọc cấu hình từ runtime server.

## 3. Áp dụng migration lên project mới

Khi project sẵn sàng, trong SQL Editor của đúng project mới, chạy toàn bộ [migration 202612080001_portfolio.sql](../../supabase/migrations/202612080001_portfolio.sql). Migration tạo 12 bảng, RLS, RPC và hai portfolio trống. Không chạy lại nếu đã áp dụng; ghi nhận migration theo quy trình CLI khi chuyển sang deploy chuẩn. Với project có dữ liệu/tên bảng trùng, cần kiểm tra và backup trước.

Không chạy fixture test tạo auth.users/role lên cloud. Tham khảo [hướng dẫn database](../../supabase/README.md).

## 4. Tạo một tài khoản chủ sở hữu

Qua chức năng quản trị Auth của Supabase, tạo tài khoản email/mật khẩu dành cho Phạm Sơn có kiểm soát. Dùng email bạn sở hữu; tắt đăng ký công khai. Lấy UUID thực tế từ Auth user rồi thực hiện trong SQL Editor:

```sql
insert into public.owner_accounts(auth_user_id)
values ('<AUTH_USER_UUID>'::uuid);
```

Thay placeholder bằng UUID đã kiểm tra. Bảng chỉ cho một owner; không dùng upsert để chuyển chủ sở hữu ngầm. Không có owner row thì dù đăng nhập thành công, website vẫn từ chối quyền quản trị.

## 5. Bật Google cho cùng người dùng

Để tái sử dụng cấu hình Google của `my-portfolio`, mở chính OAuth Web Client mà dự án cũ dùng trong Google Cloud. Trong Supabase Dashboard, mở Authentication → Sign In / Providers → Google và sao chép callback do Supabase hiển thị. Thêm callback đó vào **Authorized redirect URIs** của OAuth client cũ, cùng với callback NextAuth hiện có. Dạng thường gặp là `https://<PROJECT_REF>.supabase.co/auth/v1/callback`. Dùng đúng URL trong dashboard.

Bật Google trong Supabase và điền Client ID cùng Client Secret của OAuth client cũ trực tiếp tại đó. Ứng dụng lấy cấu hình kết nối từ hai biến Supabase đã có. Secret Google do Supabase giữ. Nếu Google OAuth consent screen đang ở chế độ Testing, kiểm tra tài khoản chủ sở hữu thuộc danh sách Test users. [Hướng dẫn Google OAuth của Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google).

Kiểm tra `SUPABASE_URL` trong `.dev.vars` khớp Project URL trong Connect trước khi thử. Nếu tên miền không phân giải được, ứng dụng chưa thể đọc trạng thái Google provider. Sau khi kết nối, xác minh Google và email/mật khẩu cùng trỏ về UUID đã đăng ký trong `owner_accounts`.

Callback từ Supabase về ứng dụng đặt trong **Authentication → URL Configuration → Redirect URLs** của Supabase.

Thêm đúng hai URL local:

- `http://127.0.0.1:4321/api/auth/callback/?lang=vi`
- `http://127.0.0.1:4321/api/auth/callback/?lang=en`

Nếu dùng localhost thay 127.0.0.1, phải cấu hình đúng hostname đó; cookie/Origin không xem chúng là cùng một origin. Production bổ sung URL HTTPS thực tế sau khi có, không mở wildcard rộng.

Dùng cùng email đã xác minh cho email/password và Google. Supabase có cơ chế liên kết identity theo email; cần kiểm tra hai cách dùng cùng Auth UUID trước khi nghiệm thu, không tạo thêm owner để che lỗi liên kết. [Identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking).

## 6. Kiểm tra kết nối thật

Chạy `npm run dev`, mở `/admin/login/`. Khi cấu hình hợp lệ về định dạng, form mở nút đăng nhập; đây chưa phải bằng chứng kết nối/migration thành công.

Thử email/mật khẩu, Google, đăng xuất và một tài khoản khác không phải owner. Tài khoản khác không được vào quản trị hoặc API. Sau đó tạo nội dung Việt, bổ sung Anh và link, lưu nháp, tải lại danh sách, mở sửa và duyệt Anh; kiểm tra bản công khai chưa đổi. Chỉ ghi nghiệm thu cloud khi các bước này thực sự đạt.

Nếu gặp 503, kiểm tra project có pause không, URL/key đúng không và migration đã áp dụng chưa. Nếu 403, kiểm tra owner UUID và identity. Không tắt RLS hoặc bỏ owner gate để xử lý lỗi kết nối. Khôi phục mật khẩu theo dashboard/Google, không hứa email SMTP production miễn phí.

## Phần chưa triển khai trong màn quản lý hiện tại

Editor hiện dùng trường chung tiêu đề, tóm tắt và Markdown cho các loại nội dung; trường cấu trúc riêng từng loại sẽ bổ sung sau khi thống nhất. Lựa chọn bài cho từng portfolio, xem trước đúng template và xuất bản có chọn trang thuộc bước M05 tiếp theo; chưa có nút xuất bản trong màn nội dung này. Dịch AI và chatbot chưa tích hợp.
