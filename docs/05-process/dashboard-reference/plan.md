# Dashboard quản lý theo dự án cũ

## Mục tiêu và ngoài phạm vi

Theo yêu cầu ngày 2026-12-08: giao diện sau đăng nhập giống dashboard my-portfolio, nhưng module theo dự án mới. Kế thừa bố cục nền video, navbar pill kính mờ, logo/account menu, lời chào lớn và thẻ thông tin. Không mang Blog/Liên hệ/Thống kê/Nhật ký, số liệu minh họa hay ô AI giả từ dashboard cũ sang.

## Căn cứ duyệt

Yêu cầu trực tiếp người dùng và [REQ-SYSTEM revision 6 / FR-15](../../01-requirements/00-README.md), [M01–M07](../../02-modules/00-MODULE-MAP.md), NFR-01. Tham khảo mã nguồn chọn lọc tại D:/Workspace/Projects/my-portfolio: dashboard/layout.tsx, dashboard.module.css, BackgroundVideo.tsx và DashboardNavbar.tsx. Không đọc/copy .env, không thay đổi dự án tham khảo. Chỉ kiểm tra mã/HTTP theo lựa chọn người dùng.

## Nhiệm vụ và phụ thuộc

| Mã | Việc và người phụ trách | Phụ thuộc | Phạm vi sửa | Tiêu chí hoàn thành | Trạng thái |
|---|---|---|---|---|---|
| D01 | Codex tách landing/editor | Owner gate hiện có | admin/index.astro, admin/content.astro | Login vẫn redirect /admin/, editor có đường dẫn riêng | Đã viết |
| D02 | Codex dựng layout giống tham chiếu | D01 | Admin.astro, background, admin.css | Nền video/fallback, nav pill và account/mobile menu; không khóa chiều cao làm mất editor | Đã viết |
| D03 | Codex ánh xạ menu module mới | Đặc tả M01–M07 | modules.ts, DashboardHome/Navigation, route module | Đúng module, đúng trạng thái, không có chức năng cũ tự bổ sung | Đã viết |
| D04 | Codex kiểm chứng | D01–D03 | tests/check/build/HTTP | SSR/menu/owner gate và editor không hồi quy | Render/check/build/HTTP đạt; browser/login thật chưa thử |

## Thay đổi và ảnh hưởng

Sau login Google/email vẫn redirect /admin/?lang=vi hoặc en; trang đích nay là tổng quan thay vì mở ngay editor. Kho nội dung chuyển sang /admin/content/. Đính kèm M03 mở khu vực link trong editor. M04/M05/M06 có trang trạng thái, chưa mở chức năng UI chưa được xây; chatbot M07 ghi rõ giai đoạn cuối. M01 ở menu tài khoản.

Các thẻ portfolio chỉ hiển thị trạng thái release lấy từ database; đọc lỗi dùng unknown, không tự giả định unpublished hoặc bịa số liệu. Dùng chung một registry module cho nav và các thẻ, tránh menu lệch đặc tả.

Nền video giữ nguyên URL trong BackgroundVideo.tsx của dự án cũ; không download/rehost và không dùng database/Storage. SSR chỉ có ảnh dự phòng local. Chỉ bật video sau hydration khi màn hình từ 768 px, không reduced-motion và không saveData; lỗi video quay về ảnh nền. URL nguồn ngoài có thể hết khả dụng; không coi playback đã nghiệm thu khi chưa kiểm tra browser. Không phát âm thanh.

Layout riêng dùng lại cho editor và trang trạng thái. Menu native details hỗ trợ keyboard, Escape, đóng khi click ngoài; màn hình hẹp dùng menu thu gọn. Editor vẫn giữ beforeunload cho dữ liệu chưa lưu. Không đổi API, SQL, owner gate, budget hoặc tạo cloud resources.

## Cách kiểm chứng

npm run test:dashboard; npm run test:content; npm run check; npm run build; HTTP smoke cho login và các private route khi không có config. Xem [kiểm chứng](verification.md). Đã phát hiện biến kết nối có giá trị trong .dev.vars nhưng chưa xác minh login/migration/owner thật. Không gửi credential giả hoặc đổi cấu hình để kiểm tra UI.
