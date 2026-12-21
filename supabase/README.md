# Database nội dung trung tâm

## Nâng cấp CMS / website riêng (2026-12-17)

Sau migration ban đầu, áp dụng đúng một lần [202612170001_content_hub.sql](migrations/202612170001_content_hub.sql). Migration bổ sung URL/repo/version cấu hình và các RPC xem trước; không xóa nội dung, draft hoặc release. Không chạy lại migration ban đầu trên DB đang có dữ liệu. Chưa áp dụng migration mới lên cloud trong lần sửa mã này. Nếu chưa áp dụng, module Website kết nối/preview báo lỗi thay vì giả lập dữ liệu.

Owner cấu hình URL HTTPS tại `/admin/portfolios/`. Các repo website chỉ dùng [hợp đồng API v1](../docs/03-architecture/01-content-delivery-v1.md); không quản lý migrations của DB này, không cần khóa Supabase hoặc session owner.

Kiểm thử `node --test tests/database.test.mjs` áp dụng cả hai migrations. RPC mới: `save_portfolio_site` kiểm tra owner/version/URL; `issue_portfolio_preview` kiểm tra owner/draft version và lưu snapshot; `read_portfolio_preview` chỉ trả snapshot khi token đúng và chưa hết hạn. Token lưu dạng hash SHA-256 trong bảng private, hết hạn sau 10 phút; dọn token hết hạn khi phát hành token mới.

## Thiết lập nền tảng ban đầu


Migration: [202612080001_portfolio.sql](migrations/202612080001_portfolio.sql). Thiết kế và hợp đồng: [DESIGN-TECHNICAL](../docs/05-process/technical-design/design-draft.md). Chưa áp dụng lên Supabase cloud.

## Kiểm thử không cần cloud

Chạy `npm ci` rồi `npm run test:db`. Bộ kiểm thử dùng PGlite (PostgreSQL nhúng), thực thi migration SQL thật và đổi role PostgreSQL cho từng tình huống. Fixture chỉ mô phỏng `auth.users`, `auth.uid()` và các role Supabase; không xác minh Google OAuth, JWT, PostgREST hoặc kết nối mạng Supabase. Không có tài khoản thật, không upload tệp và không cần billing.

Docker có trên máy phát triển nhưng engine chưa chạy, không có psql. Vì vậy chưa chạy Supabase CLI local đầy đủ hoặc kiểm thử nhiều connection thực sự. Các lỗi phiên bản được kiểm tra bằng yêu cầu stale nối tiếp; khóa transaction/advisory vẫn cần kiểm chứng trên PostgreSQL nhiều connection trước rollout thật.

## Áp dụng khi đã có môi trường Supabase được cấu hình

Migration đầu tiên dành cho project mới, chưa có các bảng cùng tên. Backup và kiểm tra schema trước khi áp dụng lên project có dữ liệu. Không chạy fixture test `auth.users` trên Supabase thật. Dùng quy trình migration của Supabase CLI hoặc SQL Editor có kiểm soát; không dùng khóa quyền cao trong frontend.

Migration tạo hai portfolio trống, không tạo auth user hay chủ sở hữu. Sau khi cấu hình Google và tài khoản email/mật khẩu cùng trỏ về một Supabase user, bootstrap đúng một owner bằng công cụ quản trị. Ví dụ SQL (thay placeholder bằng UUID đã xác minh):

```sql
insert into public.owner_accounts(auth_user_id)
values ('<AUTH_USER_UUID>'::uuid);
```

Chưa có owner thì mọi RPC quản trị đều từ chối. Không mở API đăng ký chủ sở hữu, không cho client thêm owner_accounts, không tự sửa singleton để chuyển chủ sở hữu.

## Hợp đồng RPC T02

- `save_content_revision(item_id, expected_revision_id, kind, vi, en, assets)` tạo revision bất biến. Item mới truyền NULL cho hai ID đầu. Việt bắt buộc; Anh có thể thiếu khi nháp. Sửa item cũ mà bỏ Anh sẽ giữ nội dung Anh từ revision trước ở trạng thái draft. Mọi lần save cần duyệt Anh lại; không có tự động dịch trong T02.
- `review_english_translation(item_id, expected_revision_id)` tạo revision mới với cả hai ngôn ngữ reviewed. Không UPDATE revision cũ, không duyệt bản dịch cho nguồn đã bị thay đổi bởi tab khác.
- `save_portfolio_draft(portfolio_id, expected_version, config)` lưu snapshot danh sách revision và thứ tự, trả draft version mới. Không tự chọn latest revision khi xuất bản; phải cập nhật draft trang nhận nội dung mới.
- `preview_portfolio(portfolio_id, expected_version, locale)` chỉ owner đọc; dữ liệu nháp, không được dùng làm kết quả công khai.
- `publish_portfolios(targets, idempotency_key)` xuất bản snapshot draft hiện tại của từng trang được chọn. Targets có portfolio_id, expected_release_id (NULL lần đầu), expected_draft_version. Toàn bộ lần gọi nằm trong một giao dịch; idempotency key UUID được tạo một lần tại client và giữ nguyên khi retry cùng payload. Chọn cùng nội dung trên hai trang bằng cách đưa cùng revision vào cả hai draft.
- `get_public_portfolio(slug, locale)` trả JSON của release hiện hành, NULL khi chưa xuất bản; không đọc raw drafts hoặc release lịch sử. Locale chỉ vi/en.

Nội dung T02 có ba trường chung title (1–200 ký tự), summary (tối đa 2.000), body Markdown (tối đa 50.000). Không nhận trường tùy ý; các trường đặc thù từng loại sẽ được bổ sung khi xây editor. Tối đa 20 đính kèm/revision và 100 mục/portfolio. Assets là snapshot đầy đủ, mảng rỗng nghĩa là không có đính kèm; không tự merge.

Asset gồm kind (image/video/pdf/product), url HTTPS, label_vi, label_en, alt_vi, alt_en. URL tối đa 2.048 ký tự; nhãn không rỗng; ảnh cần alt hai ngôn ngữ. URL không được backend tải về. Provider nhúng và URL hostname sẽ được xử lý bằng allowlist ở lớp render; dữ liệu database không được đưa thẳng vào iframe HTML tùy ý.

Config có dạng `{ "entries": [{ "section": "projects", "revision_id": "UUID" }] }`. Khu vực: profile, projects, experience, achievements, results, samples; khớp loại nội dung và không lặp item. Đây là hợp đồng nền; thiết kế trang sẽ quyết định cách hiển thị từng khu vực.

## Quyền và giới hạn

RLS bật trên 12 bảng. Authenticated chỉ SELECT dữ liệu owner của chính chủ; anon không SELECT raw tables. Ghi chỉ qua RPC có kiểm tra auth.uid() với singleton owner; tất cả function definer có search_path cố định và quyền execute tối thiểu. Hàm công khai chỉ lấy release hiện hành. RPC preview và mutation không cấp cho anon.

Database lưu URL và metadata, không kiểm soát việc file nguồn đổi quyền/bị xóa/bị ghi đè. Không có upload, bucket hoặc binary. T02 chưa có API HTTP, auth UI, tự động dịch, editor, xóa/ẩn, rollback UI hoặc chatbot. Body Markdown phải được sanitize trước render ở bước giao diện.
