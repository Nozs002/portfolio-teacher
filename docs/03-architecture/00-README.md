---
id: ARCH-SYSTEM
revision: 4
status: approved
updated: '2026-12-17'
---

# Kiến trúc hệ thống

Kiến trúc cấp hệ thống được chốt từ [DESIGN-INITIAL revision 2](../05-process/initial-design/design-draft.md#chốt-bản-nháp-và-tài-liệu-chính-thức), D01–D04, theo xác nhận người dùng trong chat ngày 2026-12-07. Stack/hạ tầng đã chốt trong hồ sơ kỹ thuật bên dưới; chức năng chatbot chi tiết chưa được duyệt. Xem [bản đồ module](../02-modules/00-MODULE-MAP.md).

## Kiến trúc hiện hành — CMS và website độc lập

Repo portfolio-teacher chỉ quản lý nội dung, bản nháp, bản dịch, lựa chọn nội dung theo website và xuất bản. Giao diện portfolio công khai chuyển sang repo/deployment riêng. CMS cung cấp API v1 và preview snapshot có hạn; schema và migrations do CMS sở hữu. Các phần kiến trúc một ứng dụng và renderer nội bộ bên dưới là lịch sử, được thay thế trong phạm vi giao diện công khai bởi thay đổi này.

Căn cứ chốt: [DESIGN-CONTENT-HUB revision 1](../05-process/content-hub/design-draft.md). Hợp đồng: [Content delivery v1](../03-architecture/01-content-delivery-v1.md).

## Dữ liệu và hợp đồng


### Kiến trúc ban đầu (lịch sử, phần triển khai chung được thay thế)

Một ứng dụng web chia module, một backend và một cơ sở dữ liệu quan hệ. Triển khai chung ban đầu để dễ vận hành; ranh giới module không đòi hỏi mỗi module là một dịch vụ riêng.

- Giao diện công khai: portfolio tổng quan và giảng dạy, mỗi trang có bản Việt và Anh.
- Giao diện quản trị: nội dung, bản dịch, đính kèm, xem trước và xuất bản.
- Backend: mọi thao tác quản trị kiểm tra phiên và quyền chủ sở hữu; xác thực dữ liệu và điều phối xuất bản.
- Cơ sở dữ liệu: nội dung, bản sửa, cấu hình trang, bản xuất bản và liên kết tệp.
- Đính kèm: dùng URL nguồn ngoài cho ảnh, video, PDF và sản phẩm; không có kho tệp do ứng dụng quản lý. Cơ sở dữ liệu chỉ lưu URL và metadata.
- Dịch vụ ngoài: xác thực Google/email và hỗ trợ dịch. Chọn nhà cung cấp, stack và hosting ở vòng kiến trúc tiếp theo.

### Ranh giới chatbot AI, xây dựng sau cùng

M07 được bổ sung sau khi các chức năng portfolio và quản trị đã hoàn thành. M01–M06 phải vận hành được khi chatbot chưa có, bị tắt hoặc gặp lỗi. Chưa chọn mô hình AI, nhà cung cấp, cơ chế truy xuất dữ liệu hoặc nơi đặt giao diện chat.

Đề xuất có điều kiện: nếu chatbot dành cho nhà tuyển dụng hỏi về hồ sơ, chỉ cấp dữ liệu đã xuất bản của đúng portfolio và ngôn ngữ đang xem, không cấp bản nháp hoặc quyền quản trị. Đây là phương án chờ xác nhận, chưa phải yêu cầu đã duyệt. Nếu chatbot là trợ lý riêng của chủ sở hữu, cần thiết kế quyền riêng trước khi cho phép truy cập nội dung hoặc thực hiện thao tác.

### Mô hình dữ liệu dự kiến

| Thực thể | Ý nghĩa |
|---|---|
| OwnerIdentity | Một chủ sở hữu; Google và email/mật khẩu cùng ánh xạ về chủ sở hữu này |
| ContentItem | Định danh và loại nội dung dùng chung |
| ContentRevision | Bản sửa bất biến khi được đưa vào xuất bản; gồm dữ liệu Việt–Anh, trạng thái duyệt và nguồn dịch |
| Asset | URL ngoài, loại nội dung, mô tả song ngữ, văn bản thay thế và trạng thái hiển thị; không sở hữu tệp nguồn |
| Portfolio | Định danh trang, loại thiết kế tổng quan/giảng dạy, cấu hình các khu vực |
| PortfolioRelease | Bản chụp nội dung song ngữ và cấu hình của một trang khi xuất bản |
| ReleaseEntry | Nội dung và đúng phiên bản được dùng trong một bản xuất bản |
| TranslationTask | Công việc dịch gắn với phiên bản tiếng Việt và kết quả/lỗi |

Hợp đồng đọc công khai: định danh portfolio + ngôn ngữ → bản xuất bản hiện hành cùng các nội dung và tệp được phép công khai. Không đọc trực tiếp bản nháp.

Hợp đồng xuất bản: danh sách trang đích + phiên bản nội dung + phiên bản trang đang biết → kết quả thành công hoặc lỗi. Backend kiểm tra quyền, đủ hai ngôn ngữ đã duyệt, URL hợp lệ theo nguồn hỗ trợ và xung đột phiên bản. Với một lần xuất bản nhiều trang, đề xuất cập nhật toàn bộ trang được chọn trong một giao dịch cơ sở dữ liệu; nếu lỗi thì giữ nguyên toàn bộ bản công khai cũ.

### Quy tắc giữ phiên bản riêng từng trang

Ví dụ nội dung A đang dùng bản 1 trên cả hai portfolio. Phạm Sơn sửa thành bản 2 và chỉ xuất bản cho trang tổng quan: tổng quan dùng bản 2, giảng dạy vẫn dùng bản 1. Vì vậy không để trang công khai tham chiếu bản nội dung mới nhất có thể sửa trực tiếp.

Các bản xuất bản giữ nguyên phiên bản nội dung và tham chiếu tệp tương ứng. Không xóa cứng bản nội dung hoặc metadata đang được bản xuất bản sử dụng. Để giữ bản công khai cũ đúng nội dung, dùng URL mới khi đổi tệp; nếu nguồn thay đổi tại cùng URL thì bản chụp database không bảo đảm giữ được tệp cũ. Vòng đời ẩn và thu hồi sẽ thiết kế chi tiết trước triển khai.

### Nháp, dịch và xem trước

1. Lưu nội dung Việt dạng nháp và thêm đính kèm.
2. Yêu cầu dịch Anh; kết quả lưu thành nháp để Phạm Sơn sửa và duyệt.
3. Nếu bản Việt thay đổi trong lúc dịch, kết quả cũ không được đánh dấu sẵn sàng cho bản Việt mới.
4. Khi Việt đổi sau duyệt, đánh dấu Anh cần rà soát; không tự ghi đè bản đã chỉnh.
5. Chọn trang đích, xem trước bằng chính giao diện trang và kiểm tra cả hai ngôn ngữ.
6. Xuất bản tạo bản chụp mới cho các trang được chọn; trang khác giữ bản cũ.

Xem trước yêu cầu đăng nhập chủ sở hữu. URL và metadata nháp chỉ chủ sở hữu đọc được. Tệp nguồn ngoài có thể đã công khai; hệ thống không kiểm soát quyền truy cập tại nguồn. Ảnh cần URL phù hợp; PDF/video nhúng khi nguồn cho phép và có nút mở nguồn dự phòng.

Nếu dịch lỗi, giữ nguyên nội dung và cho thử lại; vẫn cho nhập bản Anh thủ công. URL sai định dạng hoặc nguồn nhúng không hợp lệ bị từ chối; nguồn mất quyền hay bị xóa có thể làm đính kèm ngừng hiển thị sau xuất bản. Không proxy tệp để vượt giới hạn nguồn. Nếu phiên hết hạn, từ chối ghi và yêu cầu đăng nhập lại; không báo xuất bản thành công khi backend thất bại.

### Xác thực

Không mở đăng ký công khai. Google phải khớp chủ sở hữu đã cấu hình, email/mật khẩu phải thuộc cùng chủ sở hữu. Không tự cấp quyền quản trị chỉ vì đăng nhập Google thành công. Đề xuất dùng khả năng quản lý mật khẩu của dịch vụ xác thực; không lưu mật khẩu dạng rõ. Danh tính/email thực tế cấu hình riêng khi thiết lập môi trường.


## Các quyết định cần làm rõ

Xem [D05 trong hồ sơ thiết kế](../05-process/initial-design/design-draft.md#d05-giả-định-câu-hỏi-và-lựa-chọn-còn-mở). Thiết kế chi tiết phần liên quan trước khi triển khai.

## Cập nhật revision 2

Người dùng đồng ý trong chat ngày 2026-12-07: ảnh, PDF và video dùng liên kết ngoài, bỏ upload và kho tệp ứng dụng. Các quyết định công nghệ trong [đề xuất deploy](../05-process/free-deployment/design-draft.md) vẫn cần chốt riêng.

## Hạ tầng được chấp thuận

Người dùng đồng ý trong chat ngày 2026-12-07: Cloudflare Free cho website/API và Supabase Free cho PostgreSQL/Auth, không dùng Storage. Không tự nâng cấp trả phí. Chi tiết render, framework, khôi phục tài khoản và dịch vụ AI còn mở tại [hồ sơ deploy](../05-process/free-deployment/design-draft.md). Chưa tạo dịch vụ hoặc triển khai.

## Công nghệ và hợp đồng kỹ thuật đã chốt

Ngày 2026-12-08, người dùng chốt [DESIGN-TECHNICAL revision 1](../05-process/technical-design/design-draft.md#chốt-bản-nháp-và-tài-liệu-chính-thức), phần công nghệ và khởi tạo T01: Astro + React + TypeScript trên Cloudflare Workers Free; Supabase PostgreSQL/Auth Free. Định hướng render HTML theo request, no-store. Revision bất biến và xuất bản riêng từng trang giữ theo kiến trúc đã duyệt; schema/RPC cụ thể trong thiết kế kỹ thuật còn cần review. Đường dẫn công khai `/vi/`, `/en/`, `/vi/teaching/`, `/en/teaching/`; quản trị `/admin/`. Không dùng Astro session KV, Storage hoặc Images binding khi chưa cần.

## Triển khai nền dữ liệu T02

Ngày 2026-12-08, thực hiện bước database local theo yêu cầu tiếp tục của người dùng. Hợp đồng RPC cụ thể tại [DESIGN-TECHNICAL revision 2](../05-process/technical-design/design-draft.md), mã SQL và cách dùng tại [database README](../../supabase/README.md). Không ghi đè đặc tả ranh giới module: nội dung song ngữ bất biến, URL ngoài, xuất bản chọn trang và quyền một chủ sở hữu giữ nguyên. [Kiểm chứng T02](../05-process/technical-design/database-verification.md) phân biệt test PostgreSQL nhúng với phần full Supabase/chạy cạnh tranh còn chờ môi trường.

- [Hợp đồng Content delivery v1](01-content-delivery-v1.md).
