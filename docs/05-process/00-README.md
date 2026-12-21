# Kế hoạch và kiểm chứng

Về [mục lục tài liệu](../00-INDEX.md).

Tạo hồ sơ trong `<work-id>/` khi có phạm vi cần triển khai. Dùng `plan.md` cho mục tiêu, ngoài phạm vi, căn cứ duyệt, nhiệm vụ, phụ thuộc, phạm vi sửa và cách kiểm chứng. Căn cứ duyệt cần truy được ID, revision, phần được duyệt, mốc nội dung và nguồn chấp thuận.

Với thay đổi hành vi đã thống nhất, ghi mục **Thay đổi và ảnh hưởng** trong kế hoạch. Mô tả trước và sau, liên kết module, quy tắc hoặc hợp đồng bị tác động, ghi câu hỏi mở và phần cần kiểm tra lại. Khi cần review riêng, đặt `change-request.md` trong cùng hồ sơ và dẫn từ kế hoạch.

Dùng `verification.md` để ghi mốc mã, tiêu chí đạt hoặc chưa đạt, kiểm tra đã chạy, bằng chứng và giới hạn. Khi dùng `write-docs`, chọn mẫu theo loại `plan`, `verification` hoặc `change-request`. Công việc nhỏ có thể gộp kế hoạch và kiểm chứng. [Tìm nguồn chức năng trong bản đồ module](../02-modules/00-MODULE-MAP.md)

| Mã công việc | Kế hoạch | Kiểm chứng | Tiến độ |
|---|---|---|---|
| initial-design | [Bản nháp module và kiến trúc](initial-design/design-draft.md) | Chưa triển khai | Đã chốt revision 2 — thiết kế cấp module |
| free-deployment | [Công nghệ và deploy 0 đồng](free-deployment/design-draft.md) | Chưa triển khai | Đang review revision 2 |
| technical-design | [Thiết kế kỹ thuật](technical-design/design-draft.md), [kế hoạch](technical-design/plan.md) | [T01](technical-design/verification.md), [T02](technical-design/database-verification.md) | T01 và SQL T02 local hoàn thành; tích hợp Supabase chờ môi trường |
| login-reference | [Giao diện và auth](login-reference/design-draft.md) | [Kiểm chứng](login-reference/verification.md) | Build/HTTP đạt; người dùng chọn không kiểm tra Chrome; OAuth thật chờ cấu hình |
| responsive-foundation | [Kế hoạch responsive](responsive-foundation/plan.md) | [Kiểm chứng](responsive-foundation/verification.md) | Sửa mã responsive và kiểm tra HTTP đạt; NFR-01 chưa nghiệm thu thiết bị |
| content-management | [Kế hoạch editor](content-management/plan.md) | [Kiểm chứng](content-management/verification.md) | Editor nháp local có code; test/build/HTTP đạt; chưa có Supabase cloud |
| dashboard-reference | [Kế hoạch dashboard](dashboard-reference/plan.md) | [Kiểm chứng](dashboard-reference/verification.md) | Dashboard theo tham chiếu đã có; render/build/HTTP đạt |
| portfolio-visual-design | [Thiết kế các trang portfolio](portfolio-visual-design/design-draft.md) | Chưa triển khai giao diện mới | Bản nháp revision 1 |

- [Thiết kế CMS và website độc lập](content-hub/design-draft.md).
