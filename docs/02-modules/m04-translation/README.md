---
id: MOD-M04
revision: 1
status: approved
updated: '2026-12-07'
---

# M04. Hỗ trợ dịch

## Mục tiêu và phạm vi

Tạo bản dịch Anh dạng nháp từ bản Việt cụ thể; trả kết quả cho M02; không tự xuất bản hoặc ghi đè bản đã chỉnh.

Phạm vi được duyệt ở cấp ranh giới module; các câu hỏi bên dưới cần giải quyết trước khi triển khai. Riêng M07 chưa duyệt chức năng chatbot cụ thể.

## Hành vi và quy tắc

Dịch theo phiên bản nguồn cụ thể. Kết quả là bản nháp; không ghi đè phần đã chỉnh. Nguồn thay đổi khi đang dịch thì kết quả không được duyệt cho bản nguồn mới. Lỗi dịch giữ nguyên dữ liệu, cho thử lại hoặc nhập thủ công.

## Dữ liệu, giao diện và phụ thuộc

Phụ thuộc: M01, dịch vụ dịch.

Dữ liệu và hợp đồng chuẩn nằm tại [kiến trúc hệ thống](../../03-architecture/00-README.md#dữ-liệu-và-hợp-đồng). Module chỉ truy cập dữ liệu theo ranh giới đã xác định; không tự mở rộng quyền.

## Tiêu chí nghiệm thu

- M04 / FR-12: bản dịch chỉ là nháp; sửa Việt đánh dấu cần rà soát; kết quả dịch cũ không ghi đè phần chỉnh mới.

## Giả định và câu hỏi mở

Cần chốt nhà cung cấp, ngân sách và xử lý tác vụ dịch cụ thể.

## Căn cứ và tài liệu liên quan

- [Yêu cầu REQ-SYSTEM revision 2](../../01-requirements/00-README.md).
- [DESIGN-INITIAL revision 2 và căn cứ chốt](../../05-process/initial-design/design-draft.md#chốt-bản-nháp-và-tài-liệu-chính-thức): người dùng đồng ý trong chat ngày 2026-12-07, phạm vi D01–D04; D05 tiếp tục làm rõ.
- [Bản đồ module](../00-MODULE-MAP.md).
