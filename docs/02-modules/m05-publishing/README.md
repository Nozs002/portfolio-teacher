---
id: MOD-M05
revision: 3
status: approved
updated: '2026-12-17'
---

# M05. Quản lý portfolio và xuất bản

## Xuất bản tới website độc lập

Giữ nguyên snapshot, kiểm tra song ngữ, chọn đích, giao dịch và idempotency. Đích là mã website có repo riêng, không còn trang render trong CMS. CMS có phần kiểm tra nội dung nháp; xem trước đúng giao diện được mở tại preview_url bằng token snapshot 10 phút. Website đọc bản đã xuất bản khi request hoặc fetch, cache ngắn; không bắt buộc deploy lại sau khi xuất bản.

Căn cứ chốt: [DESIGN-CONTENT-HUB revision 1](../../05-process/content-hub/design-draft.md). Hợp đồng: [Content delivery v1](../../03-architecture/01-content-delivery-v1.md).

## Mục tiêu và phạm vi

Danh sách nội dung, thứ tự theo các khu vực có sẵn trong thiết kế; xem trước, chọn trang nhận cập nhật, kiểm tra song ngữ, tạo bản xuất bản; sở hữu cấu hình trang và bản xuất bản.

Phạm vi được duyệt ở cấp ranh giới module; các câu hỏi bên dưới cần giải quyết trước khi triển khai. Riêng M07 chưa duyệt chức năng chatbot cụ thể.

## Hành vi và quy tắc

Chọn nội dung, trang đích và xem trước có xác thực. Kiểm tra Việt–Anh đã duyệt và URL hợp lệ theo nguồn hỗ trợ. Tạo bản chụp riêng cho từng trang; xuất bản nhiều trang trong một giao dịch, lỗi giữ nguyên toàn bộ bản cũ. Trang không được chọn không đổi.

## Dữ liệu, giao diện và phụ thuộc

Phụ thuộc: M01, M02, M03.

Dữ liệu và hợp đồng chuẩn nằm tại [kiến trúc hệ thống](../../03-architecture/00-README.md#dữ-liệu-và-hợp-đồng). Module chỉ truy cập dữ liệu theo ranh giới đã xác định; không tự mở rộng quyền.

## Tiêu chí nghiệm thu

- M05 / FR-03, FR-04, FR-07, FR-08: xem trước đúng trang; thiếu bản dịch đã duyệt bị chặn xuất bản; xuất bản trang tổng quan không đổi trang giảng dạy; lần xuất bản lỗi giữ bản công khai cũ.

## Giả định và câu hỏi mở

Cần chốt thời gian cập nhật, làm mới bộ nhớ đệm, ẩn/xóa/thu hồi và xung đột cập nhật.

## Căn cứ và tài liệu liên quan

- [Yêu cầu REQ-SYSTEM revision 2](../../01-requirements/00-README.md).
- [DESIGN-INITIAL revision 2 và căn cứ chốt](../../05-process/initial-design/design-draft.md#chốt-bản-nháp-và-tài-liệu-chính-thức): người dùng đồng ý trong chat ngày 2026-12-07, phạm vi D01–D04; D05 tiếp tục làm rõ.
- [Bản đồ module](../00-MODULE-MAP.md).

## Cập nhật revision 2

Căn cứ: người dùng trả lời “đồng ý” trong chat ngày 2026-12-07 đối với phương án liên kết ngoài cho ảnh, PDF và video. Loại bỏ upload và kho tệp do ứng dụng quản lý; các nguyên tắc khác giữ theo DESIGN-INITIAL revision 2. Xem [hồ sơ thay đổi](../../05-process/free-deployment/design-draft.md).

## Triển khai nền SQL T02

Đã có [migration/RPC](../../../supabase/migrations/202612080001_portfolio.sql) và [hợp đồng sử dụng](../../../supabase/README.md), kiểm chứng trong [T02](../../05-process/technical-design/database-verification.md). Chưa tích hợp editor/UI hoặc cloud. Các trường riêng từng loại và giao diện tiếp tục ở bước xây module.
