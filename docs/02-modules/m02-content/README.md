---
id: MOD-M02
revision: 1
status: approved
updated: '2026-12-07'
---

# M02. Kho nội dung

## Mục tiêu và phạm vi

Hồ sơ cá nhân và nội dung dự án, kinh nghiệm, thành tích, kết quả, sản phẩm mẫu; bản nháp và các bản sửa; sở hữu nội dung và phiên bản song ngữ.

Phạm vi được duyệt ở cấp ranh giới module; các câu hỏi bên dưới cần giải quyết trước khi triển khai. Riêng M07 chưa duyệt chức năng chatbot cụ thể.

## Hành vi và quy tắc

Lưu bản nháp không đổi bản công khai. Nội dung có định danh dùng chung; bản sửa đã xuất bản bất biến. Nội dung Việt thay đổi đánh dấu Anh cần rà soát.

## Dữ liệu, giao diện và phụ thuộc

Phụ thuộc: M01, M03; gọi M04 khi yêu cầu dịch.

Dữ liệu và hợp đồng chuẩn nằm tại [kiến trúc hệ thống](../../03-architecture/00-README.md#dữ-liệu-và-hợp-đồng). Module chỉ truy cập dữ liệu theo ranh giới đã xác định; không tự mở rộng quyền.

## Tiêu chí nghiệm thu

- M02 / FR-06: lưu và sửa đủ năm loại nội dung, giữ được hai ngôn ngữ và tham chiếu đính kèm.

## Giả định và câu hỏi mở

Cần thiết kế trường dữ liệu từng loại nội dung và hồ sơ cá nhân trước triển khai.

## Căn cứ và tài liệu liên quan

- [Yêu cầu REQ-SYSTEM revision 2](../../01-requirements/00-README.md).
- [DESIGN-INITIAL revision 2 và căn cứ chốt](../../05-process/initial-design/design-draft.md#chốt-bản-nháp-và-tài-liệu-chính-thức): người dùng đồng ý trong chat ngày 2026-12-07, phạm vi D01–D04; D05 tiếp tục làm rõ.
- [Bản đồ module](../00-MODULE-MAP.md).

## Triển khai nền SQL T02

Đã có [migration/RPC](../../../supabase/migrations/202612080001_portfolio.sql) và [hợp đồng sử dụng](../../../supabase/README.md), kiểm chứng trong [T02](../../05-process/technical-design/database-verification.md). Chưa tích hợp editor/UI hoặc cloud. Các trường riêng từng loại và giao diện tiếp tục ở bước xây module.

## Editor nháp và API quản lý

Đã bổ sung code theo yêu cầu tiếp tục quản lý ngày 2026-12-08: danh sách 20 mục/trang, lọc loại, tạo/sửa Việt–Anh, link ngoài và duyệt Anh bằng RPC. Trường chung title/summary/body hiện theo T02; trường riêng từng loại còn chờ thiết kế. [Kế hoạch](../../05-process/content-management/plan.md), [kiểm chứng](../../05-process/content-management/verification.md). Người dùng xác nhận chưa có Supabase project nên chưa có nghiệm thu dữ liệu thật.
