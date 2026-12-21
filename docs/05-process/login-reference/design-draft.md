---
id: DESIGN-LOGIN-REFERENCE
revision: 2
status: approved
updated: '2026-12-08'
---

# Giao diện đăng nhập theo dự án cũ

## D01. Mục tiêu, căn cứ và phạm vi

Người dùng ngày 2026-12-08 đồng ý bước đăng nhập và yêu cầu thiết kế giao diện giống dự án cũ my-portfolio. Căn cứ [M01](../../02-modules/m01-owner-access/README.md) và [thiết kế kỹ thuật](../technical-design/design-draft.md). Phạm vi được giao: chuyển giao diện tham chiếu và tích hợp Google/email với Supabase hiện tại; không chuyển NextAuth/MongoDB, không đọc hoặc sao chép .env cũ.

## D02. Ranh giới module và hành vi

Giữ bố cục ảnh trái, thẻ kính mờ phải, nền xanh, input bo tròn, nút Google hình tròn và nút Login xanh. Giữ hiện/ẩn mật khẩu, theme sáng/tối và nền hạt nhẹ (tắt khi prefers-reduced-motion). Bổ sung chuyển Việt–Anh; dùng Email thay Username theo yêu cầu đã chốt.

Nguồn thiết kế: src/app/admin/login/page.tsx, login.css và public/assets/login_bg.jpg, login_illustration.jpg tại D:/Workspace/Projects/my-portfolio. Hai ảnh giao diện được sao chép vào public/login; đây là tài nguyên tĩnh của thiết kế, không phải upload nội dung portfolio. Không sao chép dữ liệu người dùng hay mật khẩu.

## D03. Dữ liệu, hợp đồng và phụ thuộc

React form trong Astro, chuẩn form POST để hoạt động qua server. Supabase SSR client mới mỗi request, session cookie HttpOnly, SameSite=Lax, Secure khi HTTPS, path /. Không dùng service-role key hoặc đưa khóa cấu hình vào props form.

- POST /api/auth/password/: kiểm tra Origin chính xác, giới hạn body 8 KB, xác thực email/mật khẩu. Không trim mật khẩu.
- POST /api/auth/google/: kiểm tra Origin, bắt đầu PKCE, callback cố định cùng origin, bỏ qua mọi next URL từ client.
- GET /api/auth/callback/: đổi code bằng verifier cookie, xác minh user và quyền owner.
- POST /api/auth/logout/: chỉ cùng origin, sign out local session.
- /admin/* trừ login: middleware xác minh user bằng getUser và lookup owner_accounts theo auth_user_id + RLS trước render. Không cấp quyền chỉ vì Google đăng nhập thành công.

Đăng nhập người không phải owner bị từ chối và dọn session local. Supabase lỗi thì fail closed. Login chưa cấu hình vẫn hiển thị giao diện HTTP 200 nhưng nút login bị khóa; endpoint trả 503. Lỗi không phản hồi token hoặc nội dung exception của backend. Mọi admin/auth response no-store/noindex.

Quên mật khẩu mở hướng dẫn dùng Google đã liên kết hoặc khôi phục từ Supabase dashboard; không tạo chức năng gửi email chưa có SMTP. Theme chỉ lưu lựa chọn giao diện, không lưu email/mật khẩu. Form và dashboard chỉ có khung, CRUD triển khai sau.

## D04. Tiêu chí nghiệm thu

- Bố cục desktop giống tham chiếu, mobile xếp dọc không tràn.
- Việt–Anh, theme, hiện/ẩn mật khẩu, trợ giúp khôi phục hoạt động.
- Cross-origin POST bị chặn; thiếu cấu hình không tự đăng nhập; callback không nhận next URL ngoài.
- User phải được xác minh và có owner row; signed-in khác owner, lỗi DB/Auth đều không cấp quyền.
- Typecheck/build và HTTP local đạt. Luồng Google/email thật cần cấu hình tài khoản để nghiệm thu đầy đủ.

## D05. Điểm còn mở

Cần URL/publishable key Supabase và provider Google được cấu hình, migration T02 áp dụng, một owner đã bootstrap, redirect allowlist đúng origin. Không yêu cầu gửi bí mật trong chat. Chưa có các dữ liệu này nên không tuyên bố Google OAuth đã thử end-to-end.

## Phản hồi và căn cứ chốt

Yêu cầu trong chat ngày 2026-12-08 là căn cứ thiết kế giao diện theo my-portfolio và tích hợp bước M01. Giữ ranh giới một owner và ngân sách 0 đồng. Xem [kiểm chứng](verification.md).

## Cập nhật responsive theo NFR-01

Theo yêu cầu thiết bị ngày 2026-12-08 và lệnh tiếp tục: giữ phong cách hai cột trên màn hình rộng, xếp dọc tới 800 px; viewport thấp ẩn ảnh trang trí. Vùng chạm 44 px, input 16 px, điều khiển Google/email dùng flex thay căn bằng margin âm. Xem [kế hoạch và ảnh hưởng](../responsive-foundation/plan.md), [kiểm chứng](../responsive-foundation/verification.md). Không thay đổi luồng xác thực.
