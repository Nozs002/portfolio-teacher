---
id: DESIGN-CONTENT-HUB
revision: 1
status: approved
updated: '2026-12-17'
---

# Thiết kế hệ thống nội dung trung tâm

## D01. Mục tiêu, căn cứ và phạm vi

Người dùng đề xuất tách giao diện portfolio thành các repo độc lập; repo này chỉ quản lý nội dung trong database. Căn cứ chốt: người dùng xác nhận trong chat ngày 2026-12-17: “đồng ý với thiết kế, cập nhật tài liệu và sửa đổi lại dự án”. Phạm vi chấp thuận là mô hình đã trình bày ngay trước xác nhận: CMS trung tâm, repo website riêng, nội dung dùng chung, bản nháp/xuất bản, mã website, hợp đồng phiên bản và xem trước được bảo vệ.

## D02. Ranh giới module và hành vi

M01–M04 giữ trách nhiệm hiện hành. M05 chọn revision và thứ tự riêng cho từng đích, xuất bản chọn đích; đích không chọn giữ nguyên. M06 trong repo này trở thành kết nối website và phân phối nội dung, không thiết kế hoặc render website tuyển dụng. Các repo website sở hữu giao diện nghề nghiệp, ngôn ngữ giao diện, responsive, SEO và xử lý liên kết ngoài an toàn. M07 xây sau cùng, chưa thay đổi phạm vi.

## D03. Dữ liệu, hợp đồng và phụ thuộc

Giữ mã `overview`, `teaching` ban đầu và toàn bộ dữ liệu/release hiện có. Bổ sung site_url, repository_url, preview_url, settings_version, RPC cấu hình chỉ owner và token xem trước. API công khai `/api/v1/portfolios/{code}/?locale=vi|en` chỉ đọc release hiện hành bằng client anon, cache tối đa 30 giây ở endpoint. Xem trước: owner tạo snapshot có token bí mật sống 10 phút, chuyển qua URL fragment đến preview_url đã cấu hình; repo website dùng POST đổi token lấy nội dung nháp. Token chỉ đọc một snapshot/một ngôn ngữ/một đích, không có quyền ghi. [Hợp đồng](../../03-architecture/01-content-delivery-v1.md).

## D04. Tiêu chí nghiệm thu

- Repo quản lý không phục vụ các trang portfolio công khai cũ; `/` mở `/admin/`.
- API v1 trả đúng mã/ngôn ngữ và release; không lộ nháp hoặc lịch sử.
- Cấu hình website chỉ owner sửa, kiểm tra HTTPS và xung đột phiên bản.
- Token sai/hết hạn không đọc được nháp; anon không tạo token hoặc đọc bảng token.
- Giữ toàn bộ kiểm thử chọn đích, song ngữ, rollback và idempotency.
- Các repo website mới triển khai và review riêng; chưa tạo repo hoặc deploy trong lần này.

## D05. Giả định, câu hỏi và lựa chọn còn mở

Giữ hai đích ban đầu; thêm mã website tùy ý là thay đổi tương lai. URL thực tế sẽ được chủ sở hữu nhập sau khi có repo/domain. Chưa có repo website nên chỉ xác minh hợp đồng, chưa nghiệm thu thiết kế/xem trước trên website thật. Không dùng thêm dịch vụ hoặc gói trả phí. Cache phía repo website phải được cấu hình tối đa 30 giây hoặc tắt cache để nhận cập nhật không cần build lại.

## Phản hồi theo mục

| Mục | Nhận xét | Phản hồi hoặc thay đổi | Tình trạng |
|---|---|---|---|
| D01–D05 | Đồng ý thiết kế trong chat | Ghi ranh giới và triển khai hợp đồng | Approved |

## Chốt bản nháp và tài liệu chính thức

Revision 1, ngày 2026-12-17; nguồn duyệt là chat nêu tại D01. Cập nhật [kiến trúc](../../03-architecture/00-README.md), [M05](../../02-modules/m05-publishing/README.md), [M06](../../02-modules/m06-portfolio/README.md), [yêu cầu](../../01-requirements/00-README.md).
