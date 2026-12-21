<!-- nozs002-base:begin -->
## Làm việc với Base

- Mở [mục lục dự án](docs/00-INDEX.md) để tìm thông tin và yêu cầu.
- Chọn [quy trình](.agent-system/workflows/README.md) theo việc đang làm.
- Triển khai trong phạm vi đã duyệt. Trao đổi lại khi cần đổi yêu cầu, thiết kế hoặc quyền thực hiện.
- Gọi `nozs002-requirements-interview` khi cần làm rõ yêu cầu ban đầu.
- Dùng `nozs002-design-module` để thiết kế, `nozs002-write-docs` để viết tài liệu và `nozs002-adapt-skill` để điều chỉnh skill bên ngoài.
<!-- nozs002-base:end -->

## Vòng đời server kiểm tra

- Sau mỗi lần kiểm tra, tự tắt các server dev/preview và tiến trình nền do agent khởi động phục vụ lần kiểm tra đó.
- Chỉ giữ server chạy sau khi kiểm tra nếu người dùng yêu cầu rõ ràng; cung cấp cổng và cách dừng khi giữ chạy.
- Chỉ dừng tiến trình do agent tạo, không tự tắt server hoặc tiến trình khác của người dùng.
