---
id: MOD-M01
revision: 4
status: approved
updated: '2026-12-08'
---

# M01. Truy cập chủ sở hữu

## Mục tiêu và phạm vi

Đăng nhập Google hoặc email + mật khẩu, phiên đăng nhập, kiểm tra quyền chủ sở hữu; sở hữu liên kết phương thức đăng nhập với một chủ sở hữu.

Phạm vi được duyệt ở cấp ranh giới module; các câu hỏi bên dưới cần giải quyết trước khi triển khai. Riêng M07 chưa duyệt chức năng chatbot cụ thể.

## Hành vi và quy tắc

Kiểm tra quyền chủ sở hữu tại cả giao diện và API. Không đăng ký công khai; Google và email/mật khẩu cùng ánh xạ về một chủ sở hữu. Phiên hết hạn phải từ chối ghi.

## Dữ liệu, giao diện và phụ thuộc

Phụ thuộc: Dịch vụ xác thực.

Dữ liệu và hợp đồng chuẩn nằm tại [kiến trúc hệ thống](../../03-architecture/00-README.md#dữ-liệu-và-hợp-đồng). Module chỉ truy cập dữ liệu theo ranh giới đã xác định; không tự mở rộng quyền.

## Tiêu chí nghiệm thu

- M01 / FR-02, FR-11: cả hai phương thức cho chủ sở hữu truy cập; người lạ bị chặn cả giao diện và API quản trị.

## Giả định và câu hỏi mở

Cần chốt dịch vụ xác thực, khôi phục tài khoản và danh tính chủ sở hữu trước triển khai.

## Căn cứ và tài liệu liên quan

- [Yêu cầu REQ-SYSTEM revision 2](../../01-requirements/00-README.md).
- [DESIGN-INITIAL revision 2 và căn cứ chốt](../../05-process/initial-design/design-draft.md#chốt-bản-nháp-và-tài-liệu-chính-thức): người dùng đồng ý trong chat ngày 2026-12-07, phạm vi D01–D04; D05 tiếp tục làm rõ.
- [Bản đồ module](../00-MODULE-MAP.md).

## Giao diện và tích hợp T03

Người dùng yêu cầu ngày 2026-12-08: giao diện đăng nhập giống my-portfolio. Xem [thiết kế đã giao](../../05-process/login-reference/design-draft.md) và [kiểm chứng](../../05-process/login-reference/verification.md). Supabase SSR với Google PKCE/email, cookie server và owner gate; cấu hình/tài khoản thật còn chờ thiết lập.

## Tương thích PC, điện thoại và iPad

Áp dụng [NFR-01](../../01-requirements/00-README.md#nfr-01-tương-thích-thiết-bị-và-trình-duyệt), bổ sung theo yêu cầu người dùng ngày 2026-12-08. Giao diện phải responsive ở cả Việt–Anh, dọc/ngang; không che nút/cắt form, dùng được với chạm hoặc chuột/bàn phím. Nghiệm thu theo ma trận thiết bị/trình duyệt và các luồng liên quan trong NFR-01. Chưa ghi đạt tương thích thiết bị khi chưa có bằng chứng kiểm thử.

## Trang đích sau đăng nhập

Theo yêu cầu ngày 2026-12-08 / FR-15, đăng nhập thành công mở tổng quan /admin/ theo phong cách dashboard my-portfolio cũ. Editor riêng tại /admin/content/. Giữ nguyên xác thực và quyền owner ở toàn bộ route /admin/*. Xem [kế hoạch UI](../../05-process/dashboard-reference/plan.md).
