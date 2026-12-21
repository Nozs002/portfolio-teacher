# Hệ thống quản lý nội dung của Phạm Sơn

Astro + React + TypeScript, Cloudflare Workers Free và Supabase PostgreSQL/Auth Free. Xem [mục lục dự án](docs/00-INDEX.md), [kiến trúc](docs/03-architecture/00-README.md) và [kế hoạch](docs/05-process/technical-design/plan.md).

## Chạy local

Yêu cầu Node.js 24.15 trở lên. Có thể chạy scripts bằng `pnpm run <script>`. Cài thư viện bằng `npm ci` khi đã có lockfile. Chạy `npm run dev` rồi mở `http://127.0.0.1:4321`.

- `npm run test:dashboard`: kiểm tra module/nav/landing và trạng thái render của dashboard.
- `npm run test:content`: kiểm tra hợp đồng editor, RPC, body limits và React server render.
- `npm run test:auth`: kiểm tra chính sách Origin, cấu hình và quyền chủ sở hữu.
- `npm run test:db`: chạy migration và kiểm thử quyền/xuất bản với PostgreSQL nhúng, không cần cloud.
- `npm run check`: kiểm tra Astro và TypeScript.
- `npm run build`: tạo bản build Cloudflare.
- `npm run preview`: chạy bản build trên môi trường preview do adapter hỗ trợ.
- `npm run test:smoke`: kiểm tra HTTP/HTML trên server đang chạy; mặc định cổng 4321, đổi bằng biến `SMOKE_BASE_URL`.

## Kiến trúc hiện hành

Repo này là CMS trung tâm: biên tập, duyệt Việt–Anh, chọn nội dung và xuất bản theo website. Mỗi portfolio có repo và giao diện riêng. Không còn phục vụ `/vi/`, `/en/` hoặc `/teaching/` trong CMS; `/` chuyển tới `/admin/`.

- `/admin/content/`: nội dung và bản sửa.
- `/admin/portfolios/`: mã website, URL công khai, repo và URL xem trước.
- `/admin/publishing/`: lựa chọn/thứ tự, kiểm tra nội dung, xem trước ở website riêng và xuất bản.
- `/api/v1/portfolios/{overview|teaching}/?locale=vi|en`: nội dung công khai, CORS, cache 30 giây.
- `/api/v1/preview/`: POST token riêng tư để đọc snapshot preview, không cache.

Xem [hợp đồng tích hợp cho repo website](docs/03-architecture/01-content-delivery-v1.md) và [thay đổi kiến trúc đã duyệt](docs/05-process/content-hub/design-draft.md). Chưa tạo repo website, chưa triển khai migration mới lên cloud trong lần thay đổi này.

## Môi trường và chi phí

`.env.example` và `.dev.vars.example` chỉ mô tả các biến sẽ dùng, chưa cần để chạy khung T01. Khi tích hợp Supabase, không đưa service-role key hoặc khóa AI vào bundle trình duyệt. `.env`, `.dev.vars`, build và thư viện cục bộ đều được Git bỏ qua.

Thay đổi CMS này chưa deploy lên Cloudflare hoặc áp dụng migration bổ sung lên Supabase cloud. Cấu hình chỉ chuẩn bị runtime; không đăng ký billing, domain, Images, R2 hoặc Storage. Chỉ dùng gói Free; hết quota không tự chuyển trả phí. Kiểm tra cấu hình bindings trước lần deploy thực tế.

## Thiết lập đăng nhập khi đã có Supabase

1. Áp dụng migration theo [hướng dẫn database](supabase/README.md) trên project mới được kiểm tra.
2. Cấu hình `SUPABASE_URL` và `SUPABASE_PUBLISHABLE_KEY` trong `.dev.vars` cho runtime local; cấu hình bindings tương ứng khi deploy. Không dùng service-role key. Không gửi mật khẩu hoặc khóa bí mật trong chat.
3. Tạo tài khoản email/mật khẩu cho chủ sở hữu có kiểm soát; tắt đăng ký công khai. Liên kết Google cùng user trước khi bootstrap `owner_accounts`.
4. Bật Google provider trên Supabase. Google OAuth redirect trỏ về callback do Supabase cung cấp; Supabase redirect allowlist thêm đúng `http://127.0.0.1:4321/api/auth/callback/?lang=vi` và `?lang=en`, cùng địa chỉ HTTPS production sau khi có. Tránh wildcard rộng trong production.
5. Khởi động lại local sau khi đổi bindings, thử cả hai phương thức. Xác thực thành công nhưng không có owner row vẫn bị từ chối. Nút “Quên mật khẩu?” chỉ hướng dẫn khôi phục Google/dashboard, chưa gửi email SMTP.

Mã nguồn và HTTP đã kiểm tra; cần hoàn tất các bước cấu hình trên để kiểm thử Google/email thật. Hai ảnh trong `public/login` là tài nguyên giao diện kế thừa từ my-portfolio; nội dung ảnh/PDF/video do quản trị viên đăng vẫn chỉ dùng URL ngoài.

## Responsive hiện tại

Login có bố cục xếp dọc tới 800 px, input/font và vùng chạm điều chỉnh cho thiết bị nhỏ; màn hình thấp ẩn ảnh trang trí và giữ form để cuộn. Khung portfolio/admin wrap navigation và nội dung dài. Đã kiểm tra TypeScript, build và HTTP; chưa kiểm thử layout trên trình duyệt/thiết bị thật. Xem [báo cáo responsive](docs/05-process/responsive-foundation/verification.md).

## Quản lý nội dung và kết nối database

Sau đăng nhập mở dashboard tổng quan `/admin/` theo bố cục my-portfolio cũ. Mã editor nháp ở `/admin/content/`: danh sách/lọc/phân trang, Việt–Anh, link ngoài, lưu bản sửa và duyệt bản Anh. Trang và API chỉ mở với owner đã xác minh; việc đăng nhập/lưu thật phụ thuộc cấu hình Supabase hiện có và các migration đã áp dụng. Xem [thiết lập Supabase Free](docs/00-getting-started/02-supabase-free-setup.md). Không có dữ liệu mẫu hoặc quyền quản trị tạm trong ứng dụng. Chọn bài và xuất bản nằm tại `/admin/publishing/`; website riêng cần tích hợp API/preview v1.

## Dashboard quản lý

Giao diện nền video/kính mờ, navbar pill, menu tài khoản và thẻ module theo đặc tả mới. Đính kèm mở khu vực link trong kho nội dung; dịch/xuất bản/trang portfolio/chatbot có trạng thái đúng tiến độ. Không mang các module Blog/Liên hệ/Thống kê/Nhật ký từ bản cũ sang. Nền video dùng URL tham chiếu bên ngoài, có ảnh dự phòng và không tải khi reduced-motion/saveData/màn hình hẹp. Xem [kế hoạch](docs/05-process/dashboard-reference/plan.md) và [kiểm chứng](docs/05-process/dashboard-reference/verification.md).
