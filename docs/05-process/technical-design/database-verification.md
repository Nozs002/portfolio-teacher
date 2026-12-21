# Kiểm chứng T02 — PostgreSQL, quyền và xuất bản

Ngày 2026-12-08. Căn cứ: người dùng yêu cầu “Tiếp tục” sau T01 và bước tiếp theo đã nêu là schema/phân quyền/xuất bản. Phạm vi local theo [kế hoạch](plan.md), hợp đồng cụ thể tại [DESIGN-TECHNICAL revision 2](design-draft.md).

## Thay đổi

- [Migration](../../../supabase/migrations/202612080001_portfolio.sql) tạo 12 bảng, singleton owner, RLS, quyền đọc owner-only, RPC kiểm tra chủ sở hữu và đường đọc công khai qua release hiện hành.
- Nội dung/release/URL metadata bất biến. Lưu sửa và duyệt bản Anh tạo revision mới. Sửa nguồn Việt giữ nguyên câu chữ Anh để rà soát, không tự ghi đè hoặc xuất bản.
- Xuất bản dựa vào draft trang và các expected version; khóa trang theo thứ tự, cập nhật trong một transaction. Idempotency key + payload đầy đủ chống retry tạo release trùng.
- [Kiểu hợp đồng TypeScript](../../../src/lib/database/contracts.ts), [test database](../../../tests/database.test.mjs), lệnh npm run test:db và CI.
- [Hướng dẫn database](../../../supabase/README.md) có bootstrap owner có kiểm soát, hợp đồng RPC và giới hạn.

## Kết quả kiểm chứng

`npm run test:db`: 15/15 test đạt (14 trường hợp nghiệp vụ và test cha). `npm run check`: 13 files, 0 errors, 0 warnings, 0 hints; exit code 0. Wrangler có báo không ghi được log ở AppData trong sandbox, không ảnh hưởng kết quả chẩn đoán TypeScript. Đường dẫn docs và git diff --check đạt.

| Nhóm | Kết quả |
|---|---|
| Migration và seed | Thực thi SQL trên PostgreSQL nhúng; tạo hai portfolio chưa xuất bản, không seed người dùng thật/nội dung giả |
| RLS và privileges | 12 bảng bật RLS; không có grant mutation cho anon/authenticated; người lạ không đọc nháp hoặc tự trở thành owner |
| RPC quyền | Anon bị chặn preview/publish; authenticated không phải owner bị chặn ghi |
| Nháp và đính kèm | Validate trường, URL HTTPS, giới hạn; request lỗi không để lại item mồ côi |
| Bất biến | API không UPDATE raw data; trigger chặn sửa/xóa revision và URL đã lưu kể cả câu SQL có quyền cao |
| Song ngữ | Anh chưa duyệt/thiếu bị chặn xuất bản; duyệt tạo revision mới; sửa riêng Việt giữ bản Anh cũ ở trạng thái draft |
| Chọn trang | Overview nhận bản mới, teaching vẫn giữ bản cũ |
| Transaction | Trang sau bị conflict thì release/pointer của trang trước rollback, không công khai một phần |
| Retry và stale requests | Cùng key/payload trả cùng kết quả, không tăng số release; payload khác cùng key hoặc phiên bản cũ trả conflict |
| Đầu vào sai | Locale/khu vực/target trùng/item trùng bị từ chối; raw release lịch sử không đọc công khai |

Một vòng test bổ sung phát hiện tham chiếu revision_id mơ hồ trong nhánh giữ bản Anh; đã sửa bằng alias cột và toàn bộ 15 test sau đó đạt.

## Giới hạn

PGlite chạy engine PostgreSQL thật dạng nhúng; fixture mô phỏng auth.uid/roles, không thay thế full Supabase. Docker engine chưa chạy và không có psql, nên chưa kiểm chứng OAuth/JWT/PostgREST hoặc hai connection concurrent thực tế. Lock ordering và advisory locks có trong migration, nhưng race nhiều connection cần chạy lại trên PostgreSQL/Supabase local đầy đủ trước rollout cloud.

Chưa áp dụng SQL lên Supabase cloud, tạo owner, kết nối UI hay công khai dữ liệu. T03 là tích hợp xác thực; editor, sanitizer Markdown, allowlist nhúng và các trường riêng từng loại thuộc bước tiếp theo. Không có chi phí dịch vụ mới.
