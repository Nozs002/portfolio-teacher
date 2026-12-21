---
id: DESIGN-INITIAL
revision: 2
status: approved
updated: '2026-12-07'
---

# Bản nháp thiết kế module và kiến trúc portfolio

Góp ý theo mã D01–D05. Revision 2 đã được người dùng chốt trong chat ngày 2026-12-07. Phạm vi duyệt là ranh giới module và kiến trúc D01–D04; các lựa chọn còn mở ở D05 cần thiết kế tiếp trước khi triển khai phần liên quan.

## D01. Mục tiêu, căn cứ và phạm vi

Căn cứ: [yêu cầu REQ-SYSTEM revision 2](../../01-requirements/00-README.md) và trao đổi trong chat ngày 2026-12-07. Người dùng đồng ý chuyển sang thảo luận module và kiến trúc.

Hệ thống có hai portfolio công khai (tổng quan và giảng dạy gộp giảng viên, STEM, lập trình), cùng khu quản trị chỉ Phạm Sơn sử dụng. Hai ngôn ngữ Việt–Anh; nội dung dùng chung, xuất bản tới các trang được chọn. Thiết kế portfolio tổng quan trước. Không có công cụ kéo thả thiết kế giao diện trong quản trị.

## D02. Ranh giới module và hành vi

| Mã | Module | Trách nhiệm và quyền sở hữu | Phụ thuộc |
|---|---|---|---|
| M01 | Truy cập chủ sở hữu | Đăng nhập Google hoặc email + mật khẩu, phiên đăng nhập, kiểm tra quyền chủ sở hữu; sở hữu liên kết phương thức đăng nhập với một chủ sở hữu | Dịch vụ xác thực |
| M02 | Kho nội dung | Hồ sơ cá nhân và nội dung dự án, kinh nghiệm, thành tích, kết quả, sản phẩm mẫu; bản nháp và các bản sửa; sở hữu nội dung và phiên bản song ngữ | M01, M03; gọi M04 khi yêu cầu dịch |
| M03 | Thư viện đính kèm | Ảnh, video tải lên/nhúng, PDF, liên kết sản phẩm; metadata, trạng thái xử lý và quyền truy cập tệp | M01, lưu trữ tệp |
| M04 | Hỗ trợ dịch | Tạo bản dịch Anh dạng nháp từ bản Việt cụ thể; trả kết quả cho M02; không tự xuất bản hoặc ghi đè bản đã chỉnh | M01, dịch vụ dịch |
| M05 | Quản lý portfolio và xuất bản | Danh sách nội dung, thứ tự theo các khu vực có sẵn trong thiết kế; xem trước, chọn trang nhận cập nhật, kiểm tra song ngữ, tạo bản xuất bản; sở hữu cấu hình trang và bản xuất bản | M01, M02, M03 |
| M06 | Hiển thị portfolio | Mỗi portfolio có thiết kế riêng theo phong cách nghề nghiệp; trang tổng quan và trang giảng dạy có định hướng hình ảnh, bố cục và cách kể chuyện riêng; chuyển Việt–Anh; chỉ đọc bản đã xuất bản | M05; tệp công khai của M03 |

| M07 | Chatbot AI (giai đoạn cuối) | Chức năng, người sử dụng và dữ liệu chưa chốt; giữ ranh giới tích hợp AI riêng, không phụ thuộc bắt buộc cho các module hiện có | Sẽ xác định khi thiết kế chi tiết |

Khu quản trị là giao diện phối hợp M01–M05, không phải một module nghiệp vụ riêng. M06 có hai thiết kế giao diện dùng chung hợp đồng dữ liệu. Có thể dùng chung các thành phần nền như chuyển ngôn ngữ, hiển thị tệp và khả năng truy cập; từng trang được thiết kế riêng về phân cấp thông tin, bố cục, màu sắc, kiểu chữ và cách trình bày bằng chứng năng lực. Hướng phong cách cụ thể sẽ review riêng khi thiết kế từng trang. Cấu hình sắp xếp trong M05 chỉ áp dụng các khu vực được thiết kế sẵn, không cho sửa mã hoặc tạo bố cục tùy ý.

## D03. Dữ liệu, hợp đồng và phụ thuộc

### Kiến trúc đề xuất

Một ứng dụng web chia module, một backend và một cơ sở dữ liệu quan hệ. Triển khai chung ban đầu để dễ vận hành; ranh giới module không đòi hỏi mỗi module là một dịch vụ riêng.

- Giao diện công khai: portfolio tổng quan và giảng dạy, mỗi trang có bản Việt và Anh.
- Giao diện quản trị: nội dung, bản dịch, đính kèm, xem trước và xuất bản.
- Backend: mọi thao tác quản trị kiểm tra phiên và quyền chủ sở hữu; xác thực dữ liệu và điều phối xuất bản.
- Cơ sở dữ liệu: nội dung, bản sửa, cấu hình trang, bản xuất bản và liên kết tệp.
- Kho tệp: lưu ảnh, video và PDF ngoài cơ sở dữ liệu; cơ sở dữ liệu giữ metadata và tham chiếu.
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
| Asset | Tệp hoặc URL ngoài, trạng thái và quyền truy cập |
| Portfolio | Định danh trang, loại thiết kế tổng quan/giảng dạy, cấu hình các khu vực |
| PortfolioRelease | Bản chụp nội dung song ngữ và cấu hình của một trang khi xuất bản |
| ReleaseEntry | Nội dung và đúng phiên bản được dùng trong một bản xuất bản |
| TranslationTask | Công việc dịch gắn với phiên bản tiếng Việt và kết quả/lỗi |

Hợp đồng đọc công khai: định danh portfolio + ngôn ngữ → bản xuất bản hiện hành cùng các nội dung và tệp được phép công khai. Không đọc trực tiếp bản nháp.

Hợp đồng xuất bản: danh sách trang đích + phiên bản nội dung + phiên bản trang đang biết → kết quả thành công hoặc lỗi. Backend kiểm tra quyền, đủ hai ngôn ngữ đã duyệt, tệp sẵn sàng và xung đột phiên bản. Với một lần xuất bản nhiều trang, đề xuất cập nhật toàn bộ trang được chọn trong một giao dịch cơ sở dữ liệu; nếu lỗi thì giữ nguyên toàn bộ bản công khai cũ.

### Quy tắc giữ phiên bản riêng từng trang

Ví dụ nội dung A đang dùng bản 1 trên cả hai portfolio. Phạm Sơn sửa thành bản 2 và chỉ xuất bản cho trang tổng quan: tổng quan dùng bản 2, giảng dạy vẫn dùng bản 1. Vì vậy không để trang công khai tham chiếu bản nội dung mới nhất có thể sửa trực tiếp.

Các bản xuất bản giữ nguyên phiên bản nội dung và tham chiếu tệp tương ứng. Không xóa cứng tệp hoặc bản nội dung đang được bản xuất bản sử dụng. Vòng đời xóa, ẩn và thu hồi sẽ thiết kế chi tiết trước triển khai.

### Nháp, dịch và xem trước

1. Lưu nội dung Việt dạng nháp và thêm đính kèm.
2. Yêu cầu dịch Anh; kết quả lưu thành nháp để Phạm Sơn sửa và duyệt.
3. Nếu bản Việt thay đổi trong lúc dịch, kết quả cũ không được đánh dấu sẵn sàng cho bản Việt mới.
4. Khi Việt đổi sau duyệt, đánh dấu Anh cần rà soát; không tự ghi đè bản đã chỉnh.
5. Chọn trang đích, xem trước bằng chính giao diện trang và kiểm tra cả hai ngôn ngữ.
6. Xuất bản tạo bản chụp mới cho các trang được chọn; trang khác giữ bản cũ.

Xem trước yêu cầu đăng nhập chủ sở hữu. Tệp chỉ nằm trong nháp không có URL công khai; sử dụng truy cập có kiểm tra quyền hoặc liên kết hết hạn. Liên kết video ngoài tuân theo quyền truy cập của nguồn, hệ thống không thể bảo mật video vốn đã công khai ở nguồn.

Nếu dịch lỗi, giữ nguyên nội dung và cho thử lại; vẫn cho nhập bản Anh thủ công. Nếu tải tệp lỗi/chưa xử lý xong, chưa cho xuất bản nội dung cần tệp đó. Nếu phiên hết hạn, từ chối ghi và yêu cầu đăng nhập lại; không báo xuất bản thành công khi backend thất bại.

### Xác thực

Không mở đăng ký công khai. Google phải khớp chủ sở hữu đã cấu hình, email/mật khẩu phải thuộc cùng chủ sở hữu. Không tự cấp quyền quản trị chỉ vì đăng nhập Google thành công. Đề xuất dùng khả năng quản lý mật khẩu của dịch vụ xác thực; không lưu mật khẩu dạng rõ. Danh tính/email thực tế cấu hình riêng khi thiết lập môi trường.

## D04. Tiêu chí nghiệm thu

- M01 / FR-02, FR-11: cả hai phương thức cho chủ sở hữu truy cập; người lạ bị chặn cả giao diện và API quản trị.
- M02 / FR-06: lưu và sửa đủ năm loại nội dung, giữ được hai ngôn ngữ và tham chiếu đính kèm.
- M03 / FR-10: hỗ trợ ảnh, PDF, video tải lên và nhúng, liên kết sản phẩm; tệp nháp không tự công khai.
- M04 / FR-12: bản dịch chỉ là nháp; sửa Việt đánh dấu cần rà soát; kết quả dịch cũ không ghi đè phần chỉnh mới.
- M05 / FR-03, FR-04, FR-07, FR-08: xem trước đúng trang; thiếu bản dịch đã duyệt bị chặn xuất bản; xuất bản trang tổng quan không đổi trang giảng dạy; lần xuất bản lỗi giữ bản công khai cũ.
- M06 / FR-01, FR-05, FR-09, FR-14: hai thiết kế riêng phù hợp phong cách nghề nghiệp, đổi Việt–Anh hiển thị đúng bản đã xuất bản; không lộ bản nháp.

- M07 / FR-13: triển khai sau cùng; các module khác hoạt động độc lập khi chatbot chưa được tích hợp hoặc gặp lỗi. Tiêu chí chức năng AI chờ làm rõ phạm vi.

## D05. Giả định, câu hỏi và lựa chọn còn mở

D02–D04 đã được chấp thuận trong phạm vi thiết kế cấp module. Các nguyên tắc được chốt gồm: bản chụp riêng từng portfolio, xuất bản nhiều trang theo giao dịch, cấu hình sắp xếp trong khu vực thiết kế sẵn.

Riêng chatbot: cần xác định phục vụ nhà tuyển dụng hay chủ sở hữu, nhiệm vụ, nguồn dữ liệu, quyền thao tác, lưu lịch sử và ngân sách. Các câu hỏi này được để lại cho giai đoạn cuối, không chặn M01–M06.

Cần chốt tiếp: stack và hosting; dịch vụ dịch và ngân sách; giới hạn tệp/nguồn video; thời gian cập nhật sau xuất bản và cách làm mới bộ nhớ đệm; cách khôi phục tài khoản; thao tác ẩn/xóa/thu hồi nội dung. Các điểm này cần rõ trước khi triển khai phần liên quan. Hồ sơ cá nhân là dữ liệu bổ sung đề xuất phục vụ trang tổng quan, cần xác nhận chi tiết khi thiết kế giao diện.

## Phản hồi theo mục

| Mục | Nhận xét | Phản hồi hoặc thay đổi | Tình trạng |
|---|---|---|---|
| D01–D05 | Người dùng yêu cầu đề xuất module và kiến trúc | Soạn revision 1 từ yêu cầu đã ghi nhận | Được thay thế bởi revision 2; chưa duyệt |
| D02–D05 | Thêm chatbot AI làm cuối; thiết kế từng portfolio theo phong cách nghề nghiệp | Revision 2 bổ sung M07, tính độc lập và nguyên tắc giao diện M06 | Đã ghi nhận và được chốt cùng revision 2 |

| D01–D04 | Người dùng trả lời “Đồng ý” sau tổng hợp revision 2 | Chuyển phần đã chốt sang đặc tả chính thức; giữ câu hỏi D05 để thiết kế tiếp | Đã chốt revision 2 |

## Chốt bản nháp và tài liệu chính thức

Người dùng xác nhận “Đồng ý” trong chat ngày 2026-12-07 ngay sau phần tổng hợp revision 2. Chốt DESIGN-INITIAL revision 2, D01–D04 về ranh giới bảy module, kiến trúc chung, phiên bản xuất bản và giao diện riêng theo nghề nghiệp. D05 ghi các lựa chọn chưa được quyết định; không coi stack, nhà cung cấp hoặc chức năng chi tiết chatbot là đã duyệt.

Đặc tả chính thức: [bản đồ module](../../02-modules/00-MODULE-MAP.md) và [kiến trúc hệ thống](../../03-architecture/00-README.md). Đây là thiết kế cấp module; lập thiết kế chi tiết và kế hoạch có căn cứ duyệt trước khi triển khai. M07 chỉ chốt ranh giới và thứ tự làm cuối, chưa chốt chức năng chatbot.
