---
id: DESIGN-FREE-DEPLOYMENT
revision: 2
status: in-review
updated: '2026-12-07'
---

# Bản nháp công nghệ và triển khai ngân sách 0 đồng

## D01. Mục tiêu, căn cứ và phạm vi

Người dùng yêu cầu tiếp tục dự án, deploy, database và mọi chi phí bằng 0 trong chat ngày 2026-12-07. Căn cứ [kiến trúc đã chốt](../../03-architecture/00-README.md) và [yêu cầu](../../01-requirements/00-README.md).

Ràng buộc mới: không đăng ký gói trả phí, trial cần chuyển trả phí, hoặc tự nâng cấp. Khi hết quota, chặn thao tác hoặc tạm dừng tính năng; không tự dùng dịch vụ trả tiền. Không cam kết dịch vụ miễn phí mãi mãi hoặc không gián đoạn. Chưa tạo tài khoản hoặc triển khai dịch vụ bên ngoài.

## D02. Ranh giới module và hành vi

Đề xuất React + TypeScript + Vite cho giao diện; Cloudflare Pages Free cho website và Pages Functions/Workers Free cho API mỏng. Supabase Free cung cấp PostgreSQL và Auth; không dùng Storage. Từng portfolio vẫn có thiết kế riêng. Đây là lựa chọn đề xuất, chưa đổi stack thực tế của repo.

| Thành phần | Lựa chọn đề xuất | Giới hạn cần tính |
|---|---|---|
| Website | Cloudflare Pages Free, địa chỉ pages.dev | 500 builds/tháng; không mua tên miền |
| API | Pages Functions trên Workers Free | 100.000 requests/ngày, 10 ms CPU/request; xử lý nặng đặt trong SQL hoặc dịch vụ ngoài |
| Database | Supabase Free PostgreSQL | 500 MB; dự án có thể bị pause sau khoảng 7 ngày ít hoạt động |
| Xác thực | Supabase Auth | Google và email/mật khẩu cho một chủ sở hữu; tắt đăng ký công khai |
| Đính kèm | Liên kết nguồn ngoài, không upload vào ứng dụng | Database chỉ lưu URL và metadata; khả năng hiển thị phụ thuộc quyền và nguồn |
| Dịch | API Gemini có free tier, chọn model khi tích hợp | Quota thay đổi theo model/tài khoản/khu vực; không bật billing; lỗi quota thì giữ nháp và cho nhập Anh thủ công |
| Chatbot | Chọn sau cùng | Không giả định quota AI miễn phí đáp ứng chatbot công khai không giới hạn |

Theo trao đổi mới, video chuyển sang chỉ dùng liên kết. Đề xuất áp dụng tương tự cho ảnh và PDF: không tải tệp lên hệ thống, không dùng Supabase Storage. Lưu URL, loại nội dung, tiêu đề, mô tả Việt–Anh và văn bản thay thế cho ảnh. URL trỏ tới nguồn không thuộc quyền quản lý của hệ thống.

Ảnh chỉ hiển thị trực tiếp nếu nguồn có URL ảnh truy cập được và cho phép sử dụng; link trang chia sẻ không mặc nhiên là URL ảnh. PDF có thể nhúng khi nguồn cho phép, đồng thời luôn có nút mở tài liệu. Video dùng nguồn hỗ trợ nhúng hoặc nút mở nguồn. Không proxy, tải lại hay sao chép tệp vào backend để vượt giới hạn của nguồn. Khi nguồn không cho nhúng, hiển thị nút mở nguồn thay vì để khung trống.

Link bị xóa, hết hạn hoặc đổi quyền có thể làm nội dung không truy cập được. Chủ sở hữu chịu trách nhiệm kiểm tra quyền xem và quyền sử dụng tài liệu. Tệp tại nguồn ngoài có thể đã công khai dù bài vẫn là nháp; hệ thống chỉ bảo vệ URL/metadata bản nháp trong database, không kiểm soát quyền ở nguồn. Để bản công khai cũ giữ đúng tệp, dùng URL mới khi thay nội dung thay vì ghi đè tệp tại URL cũ.

## D03. Dữ liệu, hợp đồng và phụ thuộc

Browser → Cloudflare Pages (giao diện); API Cloudflare → Supabase PostgreSQL/Auth; API dịch → Gemini Free khi được cấu hình. Không có luồng upload. API kiểm tra URL HTTPS và nguồn nhúng được hỗ trợ; không tải URL tùy ý từ server. Link mở tab mới có thuộc tính bảo vệ phù hợp.

Lệnh xuất bản gọi hàm PostgreSQL để kiểm tra phiên bản và cập nhật các trang được chọn trong một giao dịch. Áp dụng quyền ở API và database/RLS; không đưa service-role key hoặc khóa AI ra trình duyệt. URL và metadata nháp chỉ chủ sở hữu đọc được; bản xuất bản lưu URL được chọn. Quyền tệp thực tế do nguồn ngoài quyết định.

Giao diện portfolio đọc dữ liệu xuất bản qua API. Đề xuất dùng React cho cả hai mặt; client rendering có hạn chế SEO và bản xem trước khi chia sẻ. Trước khi chốt triển khai giao diện công khai, cần quyết định prerender/HTML cho từng ngôn ngữ và cơ chế cập nhật sau xuất bản. Không ép rebuild toàn bộ site với mỗi lần lưu nháp.

Supabase Free có thể pause nên website tĩnh vẫn tải nhưng nội dung động, quản trị và đăng nhập có thể gián đoạn. Không tạo truy cập giả để né chính sách pause. Phục hồi thủ công theo khả năng của nhà cung cấp; nếu người dùng cần luôn hoạt động thì phải đánh giá phương án khác hoặc đổi ràng buộc ngân sách.

Email/mật khẩu không cần gửi mail mỗi lần đăng nhập. SMTP mặc định của Supabase bị giới hạn người nhận thuộc team và không dành cho production chung. Với một chủ sở hữu, tạo tài khoản có kiểm soát; chốt quy trình khôi phục qua dashboard/Google trước triển khai, không hứa có mail khôi phục production miễn phí. Không tự thêm nhà cung cấp SMTP trả phí.

Dữ liệu gửi Gemini Free có thể được dùng cải thiện sản phẩm theo bảng giá. Chỉ dịch phần nội dung portfolio do chủ sở hữu chủ động yêu cầu; không gửi bí mật, bản nháp nhạy cảm hoặc toàn bộ database. Chốt lựa chọn này trước tích hợp. Cho phép nhập bản Anh thủ công khi chưa cấu hình dịch hoặc dịch không khả dụng.

Không mua domain, không bật R2/billing hoặc gói Pro chỉ vì có free allowance. Dùng địa chỉ mặc định; sao lưu xuất dữ liệu thủ công về máy chủ sở hữu, không giả định free tier có backup phục hồi tự động.

## D04. Tiêu chí nghiệm thu

- Không dịch vụ nào dùng gói trả phí hoặc billing tự động do cấu hình dự án tạo ra.
- Website, API, database và Auth chạy trên gói Free phù hợp trước khi đưa lên môi trường thật.
- Hết quota dịch không mất nháp và không gọi nhà cung cấp trả phí; chatbot có thể tắt độc lập.
- Không có upload ảnh/PDF/video hoặc tài nguyên Storage do ứng dụng tạo. URL không hợp lệ bị từ chối; nguồn không nhúng được có nút mở nguồn. Link ảnh không hiển thị được có mô tả và liên kết dự phòng.
- Khi database pause hoặc quota bị chặn, giao diện báo trạng thái phù hợp; không hiển thị dữ liệu nháp hoặc báo xuất bản thành công.
- Kiểm tra quyền chủ sở hữu và giao dịch xuất bản giữ nguyên tiêu chí kiến trúc đã duyệt.

## D05. Giả định, câu hỏi và lựa chọn còn mở

Người dùng đã đồng ý Cloudflare + Supabase Free trong chat ngày 2026-12-07. Đã trình bày hạn mức và khả năng Supabase pause. React/TypeScript/Vite, cách render và các chi tiết triển khai còn là đề xuất, cần thiết kế tiếp. Người dùng đã chốt chỉ dùng liên kết ngoài cho ảnh/PDF/video; đã cập nhật M03, M05, M06 và kiến trúc lên revision 2. Cloudflare + Supabase Free đã chốt; stack giao diện và chi tiết triển khai cần thiết kế tiếp. Chọn phiên bản thư viện/model khi bắt đầu triển khai và kiểm tra lại free tier lúc đó. Quyết định SEO/prerender và khôi phục tài khoản trước phần triển khai tương ứng. Không thay đổi nguyên tắc nội dung song ngữ hoặc xuất bản riêng từng trang.

## Phản hồi theo mục

| Mục | Nhận xét | Phản hồi hoặc thay đổi | Tình trạng |
|---|---|---|---|
| D01 | Yêu cầu mọi chi phí bằng 0 | Đề xuất cấu hình chỉ dùng gói Free, giảm chức năng khi hết quota | Ràng buộc đã xác nhận; phương án chờ review |
| D02–D04 | Video dùng liên kết; hỏi áp dụng tương tự với ảnh và PDF | Revision 2 đề xuất chỉ lưu URL và metadata cho mọi đính kèm | Đã chốt liên kết ngoài; phương án công nghệ tổng thể chờ review |

## Chốt bản nháp và tài liệu chính thức

DESIGN-FREE-DEPLOYMENT revision 2 được chấp thuận từng phần: Cloudflare và Supabase Free, ngân sách 0 đồng và đính kèm chỉ dùng URL ngoài. Các phần stack giao diện, AI, SEO/render và khôi phục tài khoản còn mở. Chưa triển khai dịch vụ. Giữ in-review cho đến khi chốt các phần còn lại.

## Nguồn kiểm tra ngày 2026-12-07

- [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/).
- [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/).
- [Supabase pricing](https://supabase.com/pricing).
- [Supabase project pausing](https://supabase.com/docs/guides/platform/free-project-pausing).
- [Supabase upload limits](https://supabase.com/docs/guides/storage/uploads/file-limits).
- [Supabase SMTP](https://supabase.com/docs/guides/auth/auth-smtp).
- [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing/).

Xác nhận chat ngày 2026-12-07: “đồng ý” với phương án link cho mọi đính kèm. Chấp thuận này áp dụng thay đổi đính kèm, không tự suy thành duyệt toàn bộ lựa chọn hosting/database.

Xác nhận tiếp theo: người dùng đồng ý Cloudflare + Supabase Free và cung cấp D:/Workspace/Projects/my-portfolio làm dự án tham khảo. Xem [đánh giá kế thừa](reference-review.md).

Đề xuất chi tiết mới: [DESIGN-TECHNICAL revision 1](../technical-design/design-draft.md) dùng Astro/React trên Workers thay React/Vite/Pages; chưa được chốt.
