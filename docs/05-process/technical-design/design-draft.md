---
id: DESIGN-TECHNICAL
revision: 2
status: in-review
updated: '2026-12-08'
---

# Thiết kế kỹ thuật: render, dữ liệu và phân quyền

## D01. Mục tiêu, căn cứ và phạm vi

Căn cứ [kiến trúc ARCH-SYSTEM revision 2](../../03-architecture/00-README.md), [yêu cầu REQ-SYSTEM revision 4](../../01-requirements/00-README.md), [Cloudflare/Supabase Free và giới hạn chi phí](../free-deployment/design-draft.md), [đánh giá dự án cũ](../free-deployment/reference-review.md). Người dùng yêu cầu tiếp tục thiết kế trong chat ngày 2026-12-07. Người dùng đồng ý trong chat ngày 2026-12-08 sau khi được đề nghị chốt Astro + React trên Workers Free và khởi tạo mã nguồn. Chốt lựa chọn Astro + React + TypeScript trên Workers Free và khởi tạo T01. Schema/RPC chi tiết và các lựa chọn còn mở tiếp tục review trước phần triển khai tương ứng.

## D02. Ranh giới module và hành vi

### Công nghệ đề xuất

Astro + TypeScript, tích hợp React cho giao diện quản trị và thành phần tương tác; adapter Cloudflare, triển khai website/API trên Workers Free với địa chỉ workers.dev. Supabase Free PostgreSQL/Auth. Không Storage, không server Node riêng hoặc ORM Prisma. Phiên bản tương thích cụ thể khóa trong lockfile khi khởi tạo.

Lý do: portfolio là nội dung cần HTML và metadata ngay khi tải, còn quản trị cần tương tác. Astro cho phép render theo request và tích hợp React. So với React/Vite thuần client, không phải tự xây lớp HTML SEO; so với sao chép Next.js cũ, không cần mang NextAuth/Prisma/MongoDB sang. Đổi framework là đề xuất mới, chưa được duyệt. Workers thay Pages theo hướng dẫn Astro hiện tại; Cloudflare/Supabase và ngân sách vẫn giữ nguyên.

### Đường dẫn và hiển thị

- `/vi/` và `/en/`: portfolio tổng quan.
- `/vi/teaching/` và `/en/teaching/`: portfolio giảng dạy.
- `/`: chuyển tới `/vi/`; chuyển ngôn ngữ giữ đúng loại portfolio.
- `/admin/login`, `/admin/`: quản trị; giao diện Việt–Anh như yêu cầu tất cả trang, không dịch tự động các nhãn lúc runtime.
- `/admin/preview/{portfolio}?locale=vi|en`: xem trước cần phiên chủ sở hữu, `noindex` và `Cache-Control: private, no-store`.

Trang công khai render HTML theo request từ đúng bản xuất bản, gồm title, description, canonical, hreflang và Open Graph song ngữ. Chỉ tải JavaScript cho tương tác cần thiết. Chưa cache HTML công khai ở vòng đầu: đặt `no-store` để lần tải mới sau xuất bản đọc đúng release; không cần rebuild sau sửa nội dung. Tab đang mở không tự realtime, tải lại sẽ nhận bản mới. Static assets vẫn phân phối riêng, không gọi database. Cần đo CPU thực tế trên Workers Free; nếu vượt quota, dừng triển khai phương án và review tối ưu, không tự nâng cấp.

Chưa có release: trả trang chưa xuất bản/404, không lấy bản nháp làm nội dung thay thế. Database pause/lỗi: trả 503 thân thiện, không tạo trang có dữ liệu giả hoặc báo xuất bản thành công.

## D03. Dữ liệu, hợp đồng và phụ thuộc

### Schema PostgreSQL đề xuất

| Bảng | Trường chính và quy tắc |
|---|---|
| owner_accounts | Một dòng chủ sở hữu: auth_user_id tham chiếu auth.users; client không được tự thêm hoặc đổi chủ sở hữu |
| content_items | id, kind (profile/project/experience/achievement/result/sample), latest_revision_id; chưa có thao tác ẩn/xóa trong T02 |
| content_revisions | id, content_item_id, revision_number, created_at; dữ liệu bất biến, unique(item, revision_number) |
| revision_localizations | revision_id, locale (vi/en), title, summary, body_markdown, review_state; unique(revision, locale); chỉ ghi lúc tạo revision. Fields riêng từng loại bổ sung khi xây editor |
| external_assets | id và metadata URL bất biến theo phiên bản; kind, https_url, provider, tên/mô tả Việt–Anh, alt; thay URL tạo bản mới |
| revision_assets | revision_id, asset_id, position; không cascade xóa asset đang dùng |
| portfolios | id, slug (overview/teaching), template_key, current_release_id nullable |
| portfolio_drafts | portfolio_id, config JSONB (khu vực và thứ tự), version để chống ghi đè |
| portfolio_releases | id, portfolio_id, created_at, config snapshot; bất biến |
| release_entries | release_id, section_key, content_revision_id, position; tham chiếu đúng revision |
| translation_tasks | id, source_revision_id, status, result/error; không lưu bí mật API |
| publish_requests | idempotency_key UUID, owner_id, request_payload JSONB, result; so sánh payload đầy đủ để chống lặp và xung đột |

Mỗi lần lưu sửa tạo revision mới; không UPDATE revision cũ. Bản dịch trả về tạo revision mới liên kết nguồn, không tự đánh dấu reviewed; duyệt cũng tạo revision mới với trạng thái duyệt. Vì vậy release cũ không bị thay đổi khi sửa hoặc dịch lại. Dữ liệu theo loại có schema kiểm tra riêng, không chấp nhận JSON tùy ý. Giới hạn độ dài và số bản sẽ chốt khi triển khai editor để giữ database trong quota.

### Quyền đọc/ghi

- Người xem chỉ đọc cấu hình và revision qua release hiện hành của trang. Không có SELECT công khai cho revision thô hoặc release lịch sử.
- Bật RLS cho mọi bảng trong schema API; default deny. Giao diện ẩn nút không thay thế kiểm tra quyền database.
- Chủ sở hữu: `auth.uid()` phải thuộc owner_accounts; cùng danh tính cho Google và email/mật khẩu. Không suy quyền từ email do client gửi hoặc chỉ từ role authenticated.
- Không cấp INSERT/UPDATE/DELETE trực tiếp cho các bảng bất biến. Ghi qua RPC có whitelist trường và kiểm tra quyền. Vai trò anon/authenticated không được tự đổi owner_accounts hoặc current_release_id.
- RPC có `security definer` chỉ khi cần: `search_path` cố định, tên bảng đầy đủ, REVOKE quyền mặc định, GRANT tối thiểu, kiểm tra chủ sở hữu ngay bên trong; không dựa vào việc gọi từ API là an toàn.
- Runtime không cần service-role key cho thao tác thường ngày. Dùng client Supabase theo phiên, truyền token đã xác minh cho RPC. Publishable key không phải quyền quản trị.
- API cùng origin kiểm tra Origin/CSRF cho request thay đổi dữ liệu, dùng cookie phiên an toàn theo hướng dẫn SDK, không cache phản hồi riêng tư. Markdown được sanitize; không render HTML/script tùy ý từ nội dung.

### Hợp đồng chính

`get_public_portfolio(slug, locale)` → release_id, template, nội dung đúng ngôn ngữ và metadata. Hàm chỉ lấy current_release của trang; trả not_found khi chưa có release.

`save_content_revision(item_id, expected_revision_id, kind, vi, en, assets)` → revision mới hoặc conflict. Trường chung title/summary/body có giới hạn; unknown fields bị từ chối. Bỏ Anh khi sửa bản Việt thì giữ câu chữ Anh cũ ở dạng draft; `review_english_translation(item_id, expected_revision_id)` tạo revision duyệt mới. Assets là snapshot đầy đủ, không tự merge.

`save_portfolio_draft(portfolio_id, expected_version, config)` → version mới; config có entries là section + revision_id. Tối đa 100 mục, không lặp item hoặc sai loại khu vực. `preview_portfolio(portfolio_id, expected_version, locale)` → dữ liệu nháp, owner-only và no-store khi gắn API.

`publish_portfolios(targets, idempotency_key)` → các release mới. Targets chứa portfolio_id, expected_release_id và expected_draft_version; revision được chọn nằm trong snapshot draft đó. Khóa portfolio theo thứ tự ID, kiểm tra quyền và xung đột, đủ Việt–Anh đã duyệt; tạo release snapshot và đổi current_release trong một transaction. Bất cứ lỗi nào rollback toàn bộ. Cùng idempotency key + cùng payload trả lại kết quả cũ; khác payload thì conflict. Trang không được chọn giữ nguyên release. API timeout chưa rõ kết quả phải retry cùng key/payload, không tạo lần xuất bản thứ hai.

Chi tiết triển khai T02 và giới hạn kiểm chứng xem [database README](../../../supabase/README.md). Migration không có credential/owner seed. Test PostgreSQL nhúng có auth fixture; cần kiểm chứng thêm với full Supabase và nhiều connection trước rollout thật.

Dịch AI chỉ nhận dữ liệu chủ sở hữu chủ động gửi. Chưa chọn model/provider; kết quả gắn source_revision, nếu source đổi thì giữ kết quả để xem nhưng không coi là bản dịch đã duyệt của nguồn mới. Nhập Anh thủ công vẫn hoạt động khi dịch chưa tích hợp.

### Đính kèm và khôi phục tài khoản

Chỉ URL HTTPS; video nhúng từ danh sách nguồn hỗ trợ, không cho nhập iframe HTML tùy ý. PDF ngoài không nhúng được thì mở nguồn; ảnh lỗi có alt và nút mở. Không server-fetch URL tùy ý hoặc proxy file. Link ngoài mở tab mới dùng noopener/noreferrer. URL nháp được bảo vệ nhưng quyền tệp nguồn ngoài không thuộc hệ thống.

Bootstrap một auth user và owner_accounts qua thao tác quản trị có kiểm soát, không làm từ client. Google phải liên kết đúng cùng user; kiểm thử thực tế tránh hai user độc lập. Khôi phục mật khẩu của chủ sở hữu qua dashboard Supabase nếu không có SMTP production; không mở chức năng quên mật khẩu giả định gửi mail miễn phí. Khóa bootstrap không được lưu trong repo hoặc đưa vào bundle.

## D04. Tiêu chí nghiệm thu

1. Build chạy trên runtime Cloudflare local và HTML trả về có nội dung, metadata Việt/Anh khi JavaScript tắt.
2. Anon và người authenticated khác không đọc được nháp, không gọi được RPC quản trị hoặc thay owner.
3. Nội dung revision 2 chỉ xuất bản cho overview không làm teaching đang dùng revision 1 đổi theo.
4. Hai người/tab ghi cạnh tranh trả conflict; retry cùng publish key không tạo release trùng; lỗi giữa transaction không đổi trang nào.
5. Preview không cache, không xuất hiện trong sitemap, cần phiên hợp lệ; bản thiếu Anh đã duyệt không được publish.
6. URL sai bị chặn; nguồn không nhúng được có liên kết dự phòng; không phát sinh upload/Storage.
7. Hết quota và Supabase pause được báo rõ; không tự bật billing. M01–M06 hoạt động không phụ thuộc chatbot.

## D05. Giả định, câu hỏi và lựa chọn còn mở

Astro + React trên Workers Free được chốt. Schema/RPC chi tiết và khôi phục tài khoản tiếp tục review trước khi triển khai. Định nghĩa trường editor chi tiết và thiết kế hình ảnh từng portfolio review theo module. Dịch AI chưa chọn provider; chatbot làm cuối và chưa thiết kế chức năng. Không tự thêm analytics, blog, contact form, scheduled publishing hoặc 3D từ dự án cũ.

## Phản hồi theo mục

| Mục | Nhận xét | Phản hồi hoặc thay đổi | Tình trạng |
|---|---|---|---|
| D01–D05 | Người dùng yêu cầu tiếp tục sau khi chốt hạ tầng | Soạn thiết kế kỹ thuật revision 1 | Chốt công nghệ và T01 ngày 2026-12-08; schema/RPC tiếp tục review |

| D03–D04 | Người dùng tiếp tục sau T01, bước kế tiếp đã nêu là database/phân quyền/xuất bản | Revision 2 cụ thể hóa hợp đồng T02, migration và test local; không đổi phạm vi sản phẩm | Đã triển khai local để review; chưa áp dụng cloud |

## Chốt bản nháp và tài liệu chính thức

Chốt DESIGN-TECHNICAL revision 1 ngày 2026-12-08: người dùng trả lời “Đồng ý” sau đề nghị chốt công nghệ và bắt đầu khởi tạo mã nguồn. Phạm vi đã chốt: công nghệ Astro/React/Workers, định hướng render HTML và khởi tạo T01. Không suy thành duyệt toàn bộ chi tiết schema/RPC; phần còn lại tiếp tục review theo module. Đặc tả kiến trúc cập nhật tại [ARCH-SYSTEM](../../03-architecture/00-README.md). Triển khai theo [kế hoạch](plan.md), bắt đầu T01.

## Nguồn xác minh ngày 2026-12-07

- [Astro trên Cloudflare Workers](https://docs.astro.build/en/guides/deploy/cloudflare/): triển khai HTML theo request, API và assets.
- [React integration](https://docs.astro.build/en/guides/integrations-guide/react/): dùng React trong Astro.
- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).
- [Database functions](https://supabase.com/docs/guides/database/functions).

Revision 2 cập nhật hợp đồng theo migration T02 ngày 2026-12-08; yêu cầu “Tiếp tục” là căn cứ thực hiện bước database local đã nêu. Không ghi thành chấp thuận dịch vụ cloud hoặc các lựa chọn editor/chatbot chưa thảo luận.
