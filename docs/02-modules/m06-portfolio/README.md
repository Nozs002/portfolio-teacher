---
id: MOD-M06
revision: 4
status: approved
updated: '2026-12-17'
---

# M06. Kết nối website và phân phối nội dung

## Mục tiêu và phạm vi

Repo hiện tại là CMS trung tâm. Portfolio tổng quan và giảng dạy nằm ở repo độc lập, tự thiết kế theo nghề nghiệp. M06 quản lý mã website, repo, địa chỉ công khai, địa chỉ xem trước và hợp đồng đọc nội dung; không sở hữu giao diện tuyển dụng.

## Hành vi và quy tắc

Hai mã ban đầu overview/teaching giữ nguyên; chỉ owner sửa URL HTTPS, kiểm tra settings_version để tránh ghi đè. API v1 chỉ đọc release hiện hành của đúng mã và ngôn ngữ. Website tự render, đổi Việt–Anh, responsive/SEO và cache theo hợp đồng; một nội dung có thể dùng trên nhiều website. Preview trên website riêng dùng token snapshot 10 phút do owner phát hành; không cấp quyền ghi hoặc đọc bản nháp khác.

## Dữ liệu, giao diện và phụ thuộc

Phụ thuộc M01 kiểm tra owner, M05 quản lý release, M02/M03 dữ liệu. Nguồn chuẩn: [hợp đồng v1](../../03-architecture/01-content-delivery-v1.md). Cấu hình tại `/admin/portfolios/`; API `/api/v1/portfolios/{code}/?locale=vi|en`. Không service-role key trong repo website.

## Tiêu chí nghiệm thu

- M06 / FR-16: website có mã/repo/URL riêng; CMS không còn phục vụ các route portfolio cũ.
- Public không đọc nháp/lịch sử; lỗi và CORS/cache theo hợp đồng v1.
- Owner tạo preview đúng draft version; token sai/hết hạn hoặc truy cập bảng private bị từ chối.
- Giao diện riêng trên PC/điện thoại/iPad và song ngữ được nghiệm thu tại từng repo website, không suy ra từ kiểm thử CMS.

## Giả định và câu hỏi còn mở

Hai website chưa có repo/domain được cấu hình; tạo repo, thiết kế và deploy được thực hiện trong công việc riêng. Thêm mã website tùy ý chưa trong lần này.

## Căn cứ và tài liệu liên quan

[DESIGN-CONTENT-HUB revision 1 đã duyệt](../../05-process/content-hub/design-draft.md), thay thế phạm vi render tại repo này của revision 3. Các yêu cầu giao diện nghề nghiệp từ [DESIGN-INITIAL](../../05-process/initial-design/design-draft.md) tiếp tục áp dụng ở repo website riêng. [Bản đồ module](../00-MODULE-MAP.md).
