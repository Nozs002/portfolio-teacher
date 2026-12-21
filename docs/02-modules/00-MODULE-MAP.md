# Bản đồ module

Về [mục lục](../00-INDEX.md). Căn cứ: [DESIGN-INITIAL revision 2 đã chốt](../05-process/initial-design/design-draft.md#chốt-bản-nháp-và-tài-liệu-chính-thức). Phê duyệt ở cấp ranh giới module; chưa phải phê duyệt triển khai các lựa chọn còn mở.

| Mã | Đặc tả | Trách nhiệm | Phụ thuộc | Trạng thái |
|---|---|---|---|---|
| M01 | [Truy cập chủ sở hữu](m01-owner-access/README.md) | Đăng nhập Google hoặc email + mật khẩu, phiên đăng nhập, kiểm tra quyền chủ sở hữu; sở hữu liên kết phương thức đăng nhập với một chủ sở hữu | Dịch vụ xác thực | Approved r4 — cấp module |
| M02 | [Kho nội dung](m02-content/README.md) | Hồ sơ cá nhân và nội dung dự án, kinh nghiệm, thành tích, kết quả, sản phẩm mẫu; bản nháp và các bản sửa; sở hữu nội dung và phiên bản song ngữ | M01, M03; gọi M04 khi yêu cầu dịch | Approved r1 — cấp module |
| M03 | [Thư viện đính kèm](m03-assets/README.md) | URL ảnh, video, PDF, sản phẩm và metadata; không upload | M01, nguồn liên kết ngoài | Approved r2 — cấp module |
| M04 | [Hỗ trợ dịch](m04-translation/README.md) | Tạo bản dịch Anh dạng nháp từ bản Việt cụ thể; trả kết quả cho M02; không tự xuất bản hoặc ghi đè bản đã chỉnh | M01, dịch vụ dịch | Approved r1 — cấp module |
| M05 | [Quản lý portfolio và xuất bản](m05-publishing/README.md) | Danh sách nội dung, thứ tự theo các khu vực có sẵn trong thiết kế; xem trước, chọn trang nhận cập nhật, kiểm tra song ngữ, tạo bản xuất bản; sở hữu cấu hình trang và bản xuất bản | M01, M02, M03 | Approved r3 — website độc lập |
| M06 | [Kết nối website và phân phối nội dung](m06-portfolio/README.md) | Cấu hình mã/repo/URL website; API v1 chỉ đọc release; preview token. Giao diện nằm tại repo website riêng | M05; tệp công khai của M03 | Approved r4 — CMS/website độc lập |
| M07 | [Chatbot AI (giai đoạn cuối)](m07-ai-chatbot/README.md) | Chức năng, người sử dụng và dữ liệu chưa chốt; giữ ranh giới tích hợp AI riêng, không phụ thuộc bắt buộc cho các module hiện có | Sẽ xác định khi thiết kế chi tiết | Approved r1 — cấp module |

Cập nhật theo [DESIGN-CONTENT-HUB](../05-process/content-hub/design-draft.md); [hợp đồng v1](../03-architecture/01-content-delivery-v1.md).
