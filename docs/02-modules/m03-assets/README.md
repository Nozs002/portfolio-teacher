---
id: MOD-M03
revision: 2
status: approved
updated: '2026-12-07'
---

# M03. Thư viện đính kèm

## Mục tiêu và phạm vi

Liên kết ảnh, video, PDF và sản phẩm; URL và metadata, trạng thái hiển thị; quyền tệp do nguồn ngoài quản lý.

Phạm vi được duyệt ở cấp ranh giới module; các câu hỏi bên dưới cần giải quyết trước khi triển khai. Riêng M07 chưa duyệt chức năng chatbot cụ thể.

## Hành vi và quy tắc

Không upload hoặc lưu tệp trong hệ thống. Lưu URL HTTPS và metadata song ngữ; chỉ nhúng từ nguồn được hỗ trợ, nếu không thì mở nguồn. URL và metadata nháp chỉ chủ sở hữu đọc được, nhưng tệp nguồn có thể công khai sẵn. Không tải URL tùy ý từ backend. Link ảnh lỗi có mô tả và liên kết dự phòng; PDF/video không nhúng được có nút mở nguồn.

## Dữ liệu, giao diện và phụ thuộc

Phụ thuộc: M01, lưu trữ tệp.

Dữ liệu và hợp đồng chuẩn nằm tại [kiến trúc hệ thống](../../03-architecture/00-README.md#dữ-liệu-và-hợp-đồng). Module chỉ truy cập dữ liệu theo ranh giới đã xác định; không tự mở rộng quyền.

## Tiêu chí nghiệm thu

- M03 / FR-10: hỗ trợ URL ảnh, PDF, video và sản phẩm; không upload; nguồn cho phép thì nhúng, không thì mở nguồn; metadata nháp không công khai. Quyền nguồn ngoài được thông báo rõ.

## Giả định và câu hỏi mở

Cần chốt danh sách nguồn nhúng, định dạng URL và cách kiểm tra link lỗi. Không cam kết nguồn luôn khả dụng.

## Căn cứ và tài liệu liên quan

- [Yêu cầu REQ-SYSTEM revision 2](../../01-requirements/00-README.md).
- [DESIGN-INITIAL revision 2 và căn cứ chốt](../../05-process/initial-design/design-draft.md#chốt-bản-nháp-và-tài-liệu-chính-thức): người dùng đồng ý trong chat ngày 2026-12-07, phạm vi D01–D04; D05 tiếp tục làm rõ.
- [Bản đồ module](../00-MODULE-MAP.md).

## Cập nhật revision 2

Căn cứ: người dùng trả lời “đồng ý” trong chat ngày 2026-12-07 đối với phương án liên kết ngoài cho ảnh, PDF và video. Loại bỏ upload và kho tệp do ứng dụng quản lý; các nguyên tắc khác giữ theo DESIGN-INITIAL revision 2. Xem [hồ sơ thay đổi](../../05-process/free-deployment/design-draft.md).

## Triển khai nền SQL T02

Đã có [migration/RPC](../../../supabase/migrations/202612080001_portfolio.sql) và [hợp đồng sử dụng](../../../supabase/README.md), kiểm chứng trong [T02](../../05-process/technical-design/database-verification.md). Chưa tích hợp editor/UI hoặc cloud. Các trường riêng từng loại và giao diện tiếp tục ở bước xây module.
