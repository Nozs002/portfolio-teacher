# Quản lý nội dung — giai đoạn editor nháp

## Mục tiêu và ngoài phạm vi

Theo yêu cầu ngày 2026-12-08 tiếp tục module quản lý. Triển khai phần M02/M03 dùng hợp đồng SQL đã có: danh sách phân trang 20 mục, lọc loại, mở chi tiết, tạo/sửa bản nháp Việt–Anh, link ngoài, duyệt bản Anh. Chưa có chọn bài/xem trước template/xuất bản UI M05, trường cấu trúc riêng từng loại, xóa/ẩn, AI dịch hoặc chatbot.

## Căn cứ duyệt

[M02](../../02-modules/m02-content/README.md), [M03](../../02-modules/m03-assets/README.md), [hợp đồng T02](../../../supabase/README.md), [NFR-01](../../01-requirements/00-README.md#nfr-01-tương-thích-thiết-bị-và-trình-duyệt). Người dùng yêu cầu tiếp tục module quản lý và xác nhận chưa có project Supabase; mã chuẩn bị kết nối, không triển khai cloud hoặc bypass auth. Quyền kiểm chứng giữ mã/HTTP.

## Nhiệm vụ và phụ thuộc

| Mã | Việc và người phụ trách | Phụ thuộc | Phạm vi sửa | Tiêu chí hoàn thành | Trạng thái |
|---|---|---|---|---|---|
| C01 | Codex mở rộng owner gate cho API | M01 | middleware, App.Locals | API không redirect dữ liệu riêng tư ra public, trả 401/403/503 phù hợp | Đã viết |
| C02 | Codex nối repository và RPC | T02 | lib/content, api/admin/content | Truyền đúng expected revision, không ghi raw tables | Đã viết |
| C03 | Codex xây editor và danh sách | C02 | ContentManager.tsx, admin.css | Song ngữ, link HTTPS, bảo vệ dữ liệu chưa lưu, xử lý conflict và kết quả chưa rõ | Đã viết |
| C04 | Codex kiểm chứng | C01–C03 | tests, check/build/HTTP | Test validation/repository/render; quyền và SQL giữ đúng; không mở Chrome | Test/build/HTTP đạt; cloud E2E còn chờ |
| C05 | Người dùng tạo project Free, sau đó kiểm thử kết nối | Project Supabase | .dev.vars, migration cloud, Auth/provider | Đăng nhập, lưu và tải lại dữ liệu thật | Chưa có project |

## Thay đổi và ảnh hưởng

/admin/ thay thông báo placeholder bằng editor có dữ liệu từ repository owner-only. Không có mock data hoặc đăng nhập tạm trong ứng dụng. Authenticated user không có owner row vẫn bị từ chối. API ghi kiểm tra strict Origin, JSON tối đa 512 KiB, whitelist input và không nhận owner/publication flags.

Mọi save tạo revision như SQL hiện có; duyệt Anh chỉ khi đã lưu và không có thay đổi chưa lưu. 409 giữ form để người dùng so sánh; timeout/5xx chưa rõ kết quả không tự retry, yêu cầu kiểm tra bản đã lưu trước khi cho gửi lại. Không lưu nội dung nháp riêng tư trong localStorage. SSR chỉ serialize dữ liệu cho chủ sở hữu đã được xác minh.

## Cách kiểm chứng

Xem [kiểm chứng](verification.md). Tests repository dùng stub SDK để xác minh mapping RPC; SQL thực thi ở test PostgreSQL nhúng riêng. Không gộp hai lớp này thành bằng chứng E2E Supabase. Hướng dẫn nối cloud: [Supabase Free](../../00-getting-started/02-supabase-free-setup.md).

Cập nhật điều hướng theo yêu cầu dashboard: tổng quan sau đăng nhập là /admin/, editor chuyển sang /admin/content/ và dùng chung layout kính mờ. Xem [hồ sơ dashboard](../dashboard-reference/plan.md). Hợp đồng API/SQL không đổi.
