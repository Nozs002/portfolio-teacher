---
id: REQ-SYSTEM
revision: 7
status: draft
updated: '2026-12-17'
---

# Yêu cầu và phạm vi

Về [mục lục tài liệu](../00-INDEX.md). Bản nháp ghi nhận yêu cầu ban đầu; phạm vi chi tiết đang được làm rõ trước khi thiết kế.

## FR-16. Quản lý nội dung trung tâm

Repo hiện tại là CMS; các portfolio có repo, deployment và thiết kế riêng, cùng đọc nội dung đã xuất bản từ database trung tâm qua API v1. Mỗi đích có mã, repo, URL và preview URL; chọn nội dung/thứ tự độc lập, cập nhật chỉ các đích được chọn. FR-01/05/09/14 và NFR-01 phần giao diện tuyển dụng được thực hiện tại repo website riêng. FR-07 cần xem trước đúng thiết kế riêng bằng token ngắn hạn, không công khai nháp. Không xây trình thiết kế website trong CMS.

Căn cứ chốt: [DESIGN-CONTENT-HUB revision 1](../05-process/content-hub/design-draft.md). Hợp đồng: [Content delivery v1](../03-architecture/01-content-delivery-v1.md).

## Mục tiêu và bên sử dụng

### Người dùng đã xác nhận

- Xây dựng hệ thống portfolio của Phạm Sơn.
- Nhà tuyển dụng xem các trang portfolio.
- Phạm Sơn là người yêu cầu, trưởng nhóm và người duy nhất được đăng nhập khu quản trị.
- Dự án không dùng Jira. Xem [thông tin dự án](../00-getting-started/01-project-info.md).

## Trong và ngoài phạm vi

### Cấu trúc đã xác nhận

1. Các website portfolio dành cho nhà tuyển dụng nằm ở các repo độc lập.
2. Repo này là hệ thống quản lý nội dung trung tâm, riêng Phạm Sơn đăng nhập và quản lý nội dung cho các website portfolio.
3. Phạm Sơn lựa chọn bài phù hợp để đăng và cập nhật trực tiếp sang trang portfolio tương ứng.

4. Phiên bản đầu có hai trang portfolio: tổng quan và giảng dạy. Mỗi trang được thiết kế riêng khi phát triển; thiết kế portfolio tổng quan trước.
5. Nội dung quản lý gồm dự án, kinh nghiệm, thành tích, kết quả và sản phẩm mẫu do Phạm Sơn thực hiện.
6. Nội dung có luồng lưu bản nháp → xem trước → xuất bản; lưu nháp không tự công khai.

7. Portfolio giảng dạy gộp chung ba hướng: giảng viên, giáo viên STEM và giáo viên dạy lập trình; không tách thành ba portfolio riêng.
8. Thiết kế riêng từng website trong repo tương ứng; nội dung của các website được quản lý qua CMS trung tâm. Công cụ tự thiết kế bố cục trong quản trị không thuộc phạm vi đã yêu cầu.
9. Một nội dung có thể dùng ở nhiều portfolio. Khi xuất bản thay đổi, Phạm Sơn chọn các trang nhận cập nhật; các trang không được chọn giữ nội dung đã xuất bản trước đó.

10. Nội dung được quản lý qua hệ thống này; không yêu cầu bắt buộc gom nội dung theo từng dự án.

11. Tất cả các trang có hai lựa chọn ngôn ngữ Việt và Anh, cho phép người dùng chuyển đổi ngôn ngữ.
12. Nội dung đính kèm dùng liên kết ngoài cho ảnh, video, PDF và sản phẩm; không tải tệp lên hệ thống. Database chỉ lưu URL và metadata. Quyền xem tệp do nguồn ngoài quản lý.
13. Đăng nhập quản trị bằng Google hoặc email + mật khẩu. Cả hai phương thức chỉ cho phép Phạm Sơn truy cập quản trị.
14. Phạm Sơn nhập nội dung tiếng Việt và yêu cầu hệ thống tạo bản dịch tiếng Anh dạng nháp; có thể chỉnh sửa, xem trước và duyệt trước khi xuất bản.
15. Bản dịch được lưu. Khi sửa bản tiếng Việt, hệ thống đánh dấu bản tiếng Anh cần rà soát, không tự ghi đè phần đã chỉnh. Chỉ xuất bản khi cả hai bản đã sẵn sàng; nếu chưa đủ thì giữ bản sửa ở trạng thái nháp. Khách chuyển ngôn ngữ xem bản đã được duyệt và xuất bản.

16. Bổ sung module chatbot AI, xây dựng sau cùng; mục đích, đối tượng và hành vi chi tiết sẽ làm rõ ở giai đoạn riêng.
17. Mỗi portfolio có thiết kế giao diện riêng theo phong cách nghề nghiệp, nhằm thể hiện sự chuyên nghiệp. Portfolio giảng dạy vẫn gộp ba hướng trong một trang.

18. Ngân sách triển khai và vận hành bằng 0, bao gồm database và các dịch vụ khác; không tự nâng cấp hoặc bật trả phí. Lựa chọn nhà cung cấp và giới hạn free tier xem [đề xuất triển khai](../05-process/free-deployment/design-draft.md), chưa được duyệt.

19. Website tương thích trình duyệt trên PC/máy tính, điện thoại và iPad/máy tính bảng. Giao diện responsive áp dụng toàn hệ thống, cả hai ngôn ngữ và các hướng màn hình dọc/ngang; xem NFR-01.

20. Sau đăng nhập, mở trang tổng quan quản lý có bố cục/phong cách dashboard my-portfolio cũ; menu và các module tuân theo đặc tả dự án mới. Chức năng cũ ngoài phạm vi không tự đưa sang; module chưa có giao diện hoạt động phải thể hiện trạng thái rõ ràng.

Công nghệ và hạ tầng đã chốt tại [kiến trúc](../03-architecture/00-README.md); dịch vụ hỗ trợ dịch và cấu hình triển khai thực tế còn cần hoàn thiện.

## Yêu cầu và tiêu chí chung

| ID | Yêu cầu đã xác nhận | Tiêu chí nghiệm thu nháp |
|---|---|---|
| FR-01 | Nhà tuyển dụng xem nội dung trên các trang portfolio. | Khi truy cập trang portfolio, nhà tuyển dụng xem được nội dung đã đăng cho trang đó. |
| FR-02 | Chỉ Phạm Sơn được đăng nhập và sử dụng khu quản trị. | Người chưa đăng nhập không xem được dữ liệu quản trị hoặc thực hiện thao tác quản lý; tài khoản ngoài chủ sở hữu không được quyền quản trị. |
| FR-03 | Quản lý nội dung và lựa chọn bài phù hợp cho trang portfolio tương ứng. | Phạm Sơn chọn bài và trang đích; khi đăng thành công, bài xuất hiện trên đúng trang đã chọn. |
| FR-04 | Cập nhật nội dung từ khu quản trị sang portfolio. | Sau khi cập nhật được xuất bản thành công, nhà tuyển dụng xem được phiên bản mới trên trang tương ứng. Lưu bản nháp không làm thay đổi nội dung đang công khai; thay đổi chỉ hiển thị sau khi xuất bản. Thời gian phản ánh thay đổi cần làm rõ. |
| FR-05 | Có portfolio tổng quan và một portfolio giảng dạy gộp ba hướng. | Nhà tuyển dụng truy cập được hai portfolio đã xuất bản; trang giảng dạy thể hiện các hướng giảng viên, giáo viên STEM và giáo viên dạy lập trình theo thiết kế riêng được thống nhất. |
| FR-06 | Quản lý dự án, kinh nghiệm, thành tích, kết quả và sản phẩm mẫu. | Phạm Sơn có thể lưu nội dung thuộc từng loại và lựa chọn để đăng lên portfolio phù hợp. |
| FR-08 | Dùng chung nội dung và chọn trang nhận cập nhật. | Một nội dung có thể xuất hiện trên nhiều portfolio; khi xuất bản bản sửa cho các trang được chọn, chỉ các trang đó nhận bản mới; các trang còn lại giữ bản đã xuất bản trước đó. |
| FR-07 | Lưu nháp, xem trước rồi xuất bản. | Bản nháp không xuất hiện với nhà tuyển dụng; Phạm Sơn xem trước nội dung trên trang đích trước khi xuất bản; xuất bản thành công mới cập nhật trang công khai. |
| FR-09 | Chuyển đổi Việt–Anh trên tất cả các trang. | Người dùng chọn Việt hoặc Anh và xem giao diện cùng nội dung tương ứng; chỉ cho xuất bản khi cả hai bản ngôn ngữ đã sẵn sàng; bản sửa chưa đủ bản dịch vẫn ở dạng nháp. |
| FR-10 | Hỗ trợ ảnh, video, PDF và liên kết sản phẩm. | Chủ sở hữu lưu URL và mô tả ảnh, video, PDF, sản phẩm; không có upload. Nhà tuyển dụng xem nội dung nhúng nếu nguồn cho phép hoặc dùng liên kết mở nguồn; nguồn lỗi có hiển thị dự phòng. |
| FR-11 | Đăng nhập Google hoặc email + mật khẩu dành cho chủ sở hữu. | Phạm Sơn truy cập được quản trị bằng cả hai phương thức; người khác không có quyền quản trị dù đăng nhập Google thành công. |
| FR-12 | Hỗ trợ dịch có rà soát trước khi xuất bản. | Chủ sở hữu tạo bản dịch nháp từ tiếng Việt, chỉnh sửa và duyệt; sửa tiếng Việt đánh dấu bản Anh cần rà soát, không ghi đè phần đã chỉnh; chưa đủ hai bản sẵn sàng thì không xuất bản bản sửa. |
| FR-13 | Có module chatbot AI xây dựng sau cùng. | Tiêu chí chức năng chatbot sẽ được thống nhất trước khi triển khai module; không chặn triển khai các phần portfolio và quản trị. |
| FR-14 | Giao diện riêng theo phong cách nghề nghiệp. | Mỗi portfolio có thiết kế được review riêng, phù hợp định vị nghề nghiệp của trang; không chỉ thay nội dung trên một bố cục giống nhau. |
| FR-15 | Dashboard sau đăng nhập kế thừa giao diện dự án cũ, chức năng theo module mới. | Đăng nhập chủ sở hữu thành công dẫn tới tổng quan quản lý; từ đó mở kho nội dung riêng. Menu dẫn đúng M01–M07, giữ Việt–Anh/responsive; module chưa triển khai không trình bày như đang hoạt động. |

Các tiêu chí là cách diễn giải để người dùng review, chưa phải đặc tả đã duyệt. Liên kết đặc tả chi tiết qua [bản đồ module](../02-modules/00-MODULE-MAP.md) khi bước sang thiết kế.

## NFR-01. Tương thích thiết bị và trình duyệt

Yêu cầu người dùng bổ sung ngày 2026-12-08: website phải sử dụng được trên PC, điện thoại và iPad. Áp dụng cho portfolio tổng quan, portfolio giảng dạy, đăng nhập, khu quản trị, biên tập, xem trước và chatbot khi được triển khai; cả tiếng Việt và tiếng Anh.

### Tiêu chí nghiệm thu responsive

- Bố cục tự thích nghi với chiều rộng màn hình; kiểm tra các mốc 320, 390, 768, 820, 1024, 1366 và 1920 CSS px, cùng các kích thước giữa các mốc. Các mốc là bộ kiểm tra, không ép mọi trang dùng cùng breakpoint hoặc thiết kế.
- Điện thoại và iPad dùng được ở cả hướng dọc và ngang; đổi hướng không mất bản nháp hoặc dữ liệu đang nhập.
- Không mất/chồng chữ, cắt form, che nút thao tác hoặc buộc cuộn ngang toàn trang. Bảng rộng, mã nguồn và tài liệu nhúng có thể cuộn trong vùng riêng có giới hạn chiều rộng.
- Menu, form, hộp thoại và nội dung nhúng vừa viewport; bàn phím ảo không làm người dùng mất khả năng truy cập trường nhập hoặc nút chính. Ảnh/video giữ tỉ lệ; PDF không nhúng được có liên kết mở nguồn theo FR-10.
- Có thể thao tác bằng chuột/bàn phím trên PC và chạm trên điện thoại/iPad; chức năng thiết yếu không chỉ xuất hiện khi hover. Nút/điều khiển chạm có vùng tương tác tối thiểu 44 × 44 CSS px hoặc khoảng trống tương đương để tránh bấm nhầm.
- Chữ, điều hướng và tác vụ chính vẫn dùng được khi phóng to 200%; focus bàn phím rõ, thứ tự focus hợp lý. Nội dung Việt–Anh dài khác nhau không làm vỡ bố cục.
- Các luồng xem portfolio, đổi ngôn ngữ, đăng nhập, lưu nháp, xem trước và xuất bản hoạt động trên các nhóm thiết bị mục tiêu; không chỉ kiểm tra trang chủ.

### Ma trận kiểm chứng

| Nhóm | Trình duyệt mục tiêu | Kiểm tra |
|---|---|---|
| PC/máy tính | Chrome, Edge, Firefox và Safari trên hệ điều hành hỗ trợ | Bố cục desktop, chuột/bàn phím, zoom 200%, các luồng chính |
| Điện thoại | Safari trên iPhone/iOS; Chrome trên Android | Viewport hẹp, chạm, bàn phím ảo, dọc/ngang, nội dung nhúng |
| iPad/máy tính bảng | Safari trên iPadOS; Chrome Android trên tablet khi có môi trường | Dọc/ngang, độ rộng cửa sổ thay đổi, menu và form quản trị |

Mục tiêu là các bản trình duyệt ổn định đang được hỗ trợ tại thời điểm kiểm thử; ghi rõ phiên bản OS/trình duyệt, viewport và thiết bị vào báo cáo khi nghiệm thu. Chưa cam kết các phiên bản cũ chưa được kiểm chứng.

Kiểm tra responsive bằng mô phỏng viewport là một lớp kiểm tra; Safari/iPadOS và bàn phím/chạm cần xác minh bằng môi trường phù hợp trước khi ghi đạt. Hiện chỉ bổ sung yêu cầu, chưa coi tương thích đa thiết bị đã được nghiệm thu. Lựa chọn trước đó chỉ kiểm tra mã/HTTP được giữ nguyên; việc thêm yêu cầu này không tự cấp quyền thao tác Chrome.

## Câu hỏi mở và căn cứ

Các yêu cầu chức năng trên đã được xác nhận qua từng lượt trao đổi. Bản tổng hợp và tiêu chí nghiệm thu vẫn giữ trạng thái `draft` để review toàn bộ trước khi thiết kế chi tiết.

| Điểm cần xác định | Quyết định bị ảnh hưởng | Thời điểm làm rõ |
|---|---|---|
| Mục đích, người sử dụng, dữ liệu và quyền của chatbot | Phạm vi module AI | Trước khi thiết kế chi tiết chatbot, ở giai đoạn cuối |
| Công nghệ, dịch vụ dịch và môi trường triển khai | Kiến trúc, chi phí và vận hành | Khi soạn thiết kế đề xuất |
| Danh sách nguồn nhúng và URL được hỗ trợ | Hiển thị đính kèm ngoài | Khi thiết kế quản lý đính kèm |
| Thời gian phản ánh thay đổi sau xuất bản | Tiêu chí cập nhật nội dung công khai | Khi thiết kế xuất bản |

Căn cứ: trao đổi trực tiếp trong chat ngày 2026-12-07. Người dùng xác nhận mục tiêu, vai trò Phạm Sơn, không dùng Jira; hai phần portfolio/quản trị; các loại nội dung; luồng lưu nháp, xem trước, xuất bản; thiết kế riêng từng trang khi phát triển; quản lý nội dung qua hệ thống; nội dung dùng chung nhiều portfolio, cập nhật các trang được chọn. Phạm vi hiện tại gồm portfolio tổng quan và giảng dạy gộp ba hướng, làm trang tổng quan trước; chuyển đổi Việt–Anh; ảnh, video tải lên và nhúng, PDF, liên kết sản phẩm. Lượt “đồng ý” gần nhất xác nhận quy trình dịch nháp có chủ sở hữu rà soát và hai phương thức Google hoặc email + mật khẩu. Chưa có căn cứ duyệt toàn bộ bản tổng hợp hoặc thiết kế.

Bổ sung từ phản hồi tiếp theo: chatbot AI thực hiện sau cùng; giao diện mỗi portfolio thiết kế theo phong cách nghề nghiệp.

Xác nhận mới nhất trong chat ngày 2026-12-07: người dùng đồng ý chỉ dùng liên kết ngoài cho ảnh, PDF và video. Quyết định này thay thế yêu cầu upload trước đó; không tự động chốt các nhà cung cấp trong đề xuất deploy.

Căn cứ revision 5: yêu cầu trực tiếp trong chat ngày 2026-12-08 về tương thích website trên PC, điện thoại và iPad; NFR-01 áp dụng xuyên suốt mọi giao diện. Các tiêu chí kiểm chứng cụ thể ở NFR-01 là căn cứ thiết kế/kiểm thử, không phải kết quả kiểm thử đã đạt.

Căn cứ revision 6: yêu cầu trực tiếp ngày 2026-12-08 điều chỉnh trang quản lý sau đăng nhập theo giao diện dashboard dự án cũ nhưng dùng module theo đặc tả mới.


## Điều hướng khu quản trị

Theo xác nhận trong chat, thanh chính gồm Thông tin, Dự án, Kinh nghiệm & thành tích, và Portfolio & xuất bản. Thông tin quản lý họ tên, ngày sinh nếu có, học vấn và hồ sơ cơ bản. Dự án quản lý các sản phẩm cá nhân như code, video, poster, website và IoT. Kinh nghiệm & thành tích bao gồm công việc, giảng dạy, chứng chỉ và kết quả. Portfolio & xuất bản phụ trách chọn bài, xem trước và xuất bản.

Ba mục biên tập dùng các nhóm nội dung trong M02. Đính kèm và hỗ trợ dịch thuộc luồng biên tập, tài khoản nằm trong menu góc phải, chatbot thực hiện ở giai đoạn cuối. Giao diện hiện dùng editor chung; trường hồ sơ và danh mục dự án có cấu trúc sẽ được thiết kế riêng.
