---
id: MOD-M07
revision: 1
status: approved
updated: '2026-12-07'
---

# M07. Chatbot AI (giai đoạn cuối)

## Mục tiêu và phạm vi

Chatbot là trợ lý riêng của Phạm Sơn, được mở từ ô nhập lệnh màu trắng trong khối chào mừng trên dashboard quản trị. Giữ bố cục và nội dung chào mừng. Ô nhập cho phép gõ lệnh và nút gửi bị khóa cho đến khi tích hợp chatbot. Chức năng và dữ liệu chưa chốt; giữ ranh giới tích hợp AI riêng, không phụ thuộc bắt buộc cho các module hiện có.

Phạm vi được duyệt ở cấp ranh giới module; các câu hỏi bên dưới cần giải quyết trước khi triển khai. Riêng M07 chưa duyệt chức năng chatbot cụ thể.

## Hành vi và quy tắc

Xây dựng sau cùng. M01–M06 vận hành độc lập khi chatbot chưa có, bị tắt hoặc lỗi. Chưa cấp quyền đọc bản nháp, quyền quản trị hoặc thao tác dữ liệu cho chatbot. Phương án hỏi đáp dữ liệu portfolio công khai chỉ là đề xuất chờ thiết kế riêng.

## Dữ liệu, giao diện và phụ thuộc

Phụ thuộc: Sẽ xác định khi thiết kế chi tiết.

Dữ liệu và hợp đồng chuẩn nằm tại [kiến trúc hệ thống](../../03-architecture/00-README.md#dữ-liệu-và-hợp-đồng). Module chỉ truy cập dữ liệu theo ranh giới đã xác định; không tự mở rộng quyền.

## Tiêu chí nghiệm thu

- M07 / FR-13: triển khai sau cùng; các module khác hoạt động độc lập khi chatbot chưa được tích hợp hoặc gặp lỗi. Tiêu chí chức năng AI chờ làm rõ phạm vi.

## Giả định và câu hỏi mở

Chưa chốt nhiệm vụ, nguồn dữ liệu, quyền, lịch sử, mô hình và ngân sách. Module này chưa đủ điều kiện triển khai.

## Căn cứ và tài liệu liên quan

- [Yêu cầu REQ-SYSTEM revision 2](../../01-requirements/00-README.md).
- [DESIGN-INITIAL revision 2 và căn cứ chốt](../../05-process/initial-design/design-draft.md#chốt-bản-nháp-và-tài-liệu-chính-thức): người dùng đồng ý trong chat ngày 2026-12-07, phạm vi D01–D04; D05 tiếp tục làm rõ.
- [Bản đồ module](../00-MODULE-MAP.md).
