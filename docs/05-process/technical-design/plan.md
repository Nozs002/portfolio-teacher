# Kế hoạch triển khai

## Mục tiêu và ngoài phạm vi

Triển khai từng phần portfolio và quản trị theo [thiết kế kỹ thuật](design-draft.md). Chatbot sau cùng; chưa triển khai các tính năng thêm từ dự án cũ.

## Căn cứ duyệt

Đã chốt [DESIGN-INITIAL revision 2](../initial-design/design-draft.md), Cloudflare + Supabase Free và đính kèm URL ngoài theo [hồ sơ deploy](../free-deployment/design-draft.md). Người dùng chốt phần công nghệ Astro/React/Workers trong DESIGN-TECHNICAL revision 1 và khởi tạo mã nguồn trong chat ngày 2026-12-08. T01 được thực hiện trước; các phần cần tài khoản thật hoặc review giao diện tiếp tục theo phụ thuộc.

## Nhiệm vụ và phụ thuộc

| Mã | Việc và người phụ trách | Phụ thuộc | Phạm vi sửa | Tiêu chí hoàn thành | Trạng thái |
|---|---|---|---|---|---|
| T01 | Codex khởi tạo Astro/React/TypeScript | Chốt thiết kế kỹ thuật | package, src, cấu hình Cloudflare và env mẫu | Build và runtime local chạy được, không chứa bí mật | Hoàn thành T01 — xem kiểm chứng |
| T02 | Codex tạo migration, RLS, RPC và dữ liệu kiểm thử | T01 | supabase/migrations, tests | Quyền, bất biến và transaction qua kiểm tra database thật local | SQL và test local hoàn thành; full Supabase/concurrency chờ môi trường |
| T03 | Codex xây đăng nhập và khung quản trị | T02 | M01 và admin | Google/email cùng owner; người lạ không có quyền | Code auth + login theo tham chiếu đã có; chờ cấu hình và E2E thật |
| T04 | Codex thiết kế portfolio tổng quan | T01 | Giao diện M06 | Review riêng bố cục và nội dung Việt–Anh trước hoàn thiện | Chờ T01 |
| T05 | Codex xây editor, URL, nháp/xem trước/xuất bản | T02, T03, T04 | M02, M03, M05 | Đạt luồng song ngữ và cập nhật từng trang | Editor nháp M02/M03 đang triển khai; UI chọn trang/xuất bản M05 chưa làm |
| T06 | Codex thiết kế và tích hợp portfolio giảng dạy | T05 | Template teaching | Thiết kế nghề nghiệp riêng, dùng chung kho nội dung | Chờ T05 |
| T07 | Codex tích hợp hỗ trợ dịch | Chốt provider/model Free | M04 | Nháp dịch có review, hết quota không mất dữ liệu | Chờ lựa chọn dịch |
| T08 | Codex chuẩn bị deploy Free và kiểm thử end-to-end | T01–T07; tài khoản/cloud cấu hình sẵn | CI, hướng dẫn vận hành | Deploy reviewable, không bật billing; kiểm tra quyền và HTML | Chờ phụ thuộc |
| T09 | Thiết kế và xây chatbot | M01–M06 hoàn thành; chốt chức năng riêng | M07 | Tiêu chí AI được duyệt riêng | Để cuối |

## Thay đổi và ảnh hưởng

Framework Astro/React và Workers thay đề xuất React/Vite/Pages chưa chốt trước đó. Database PostgreSQL/Auth, nội dung URL ngoài, giới hạn chi phí và cách xuất bản riêng từng trang giữ nguyên. Không sao chép auth/ORM hoặc dữ liệu bí mật từ my-portfolio.

## Cách kiểm chứng

Build/typecheck và chạy thử adapter Cloudflare. Test database cho owner/anon/người khác, revision bất biến, xuất bản chọn trang, rollback, conflict/idempotency. Kiểm tra HTML song ngữ, metadata, preview no-store và browser cho luồng quản trị/xuất bản/đính kèm lỗi. Mỗi bước ghi kết quả kiểm chứng trước khi chuyển bước. [Kiểm chứng T01](verification.md): typecheck, build và HTTP local đạt ngày 2026-12-08; các module nghiệp vụ chưa triển khai.

## Tiến độ T02 ngày 2026-12-08

Theo yêu cầu tiếp tục bước database, đã tạo migration/RLS/RPC local và cụ thể hóa hợp đồng ở revision 2. [Kiểm chứng T02](database-verification.md): 15 test PostgreSQL nhúng đạt; chưa chạy full Supabase/Auth và nhiều connection do Docker engine chưa hoạt động. Chưa áp dụng migration lên cloud.

## Tiến độ T03 ngày 2026-12-08

Theo yêu cầu giao diện giống dự án cũ, đã chuyển bố cục vào React/Astro và tích hợp SDK Supabase server-side, Google PKCE, email/mật khẩu, owner gate và sign out. [Thiết kế](../login-reference/design-draft.md), [kiểm chứng](../login-reference/verification.md). Chưa có Supabase/provider thật nên không tính OAuth E2E là đạt.

## Tương thích đa thiết bị — yêu cầu bổ sung ngày 2026-12-08

Áp dụng [NFR-01](../../01-requirements/00-README.md#nfr-01-tương-thích-thiết-bị-và-trình-duyệt) cho T03–T09 có giao diện. Kiểm tra từng portfolio và quản trị trên PC, điện thoại, iPad; Việt–Anh, dọc/ngang, chạm/bàn phím, zoom và bàn phím ảo. Ghi riêng kết quả mô phỏng viewport với kết quả thiết bị/trình duyệt thực tế; không dùng kết quả HTTP thay cho kiểm chứng responsive. Bổ sung này chưa thay đổi lựa chọn người dùng chỉ kiểm tra mã/HTTP trong phiên hiện tại.

## Tiến độ quản lý nội dung ngày 2026-12-08

Người dùng yêu cầu tiếp tục module quản lý và xác nhận chưa có project Supabase. Triển khai editor nháp theo [kế hoạch](../content-management/plan.md), chưa mở đường tắt auth. [Hướng dẫn tạo/nối project Free](../../00-getting-started/02-supabase-free-setup.md). T05 được tách phần kho nội dung độc lập với thiết kế template T04; chọn bài/preview/xuất bản template vẫn chờ bước tiếp theo.
