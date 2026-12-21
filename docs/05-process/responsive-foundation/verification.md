# Kiểm chứng responsive nền tảng

## Căn cứ và mốc đã kiểm tra

Ngày 2026-12-08, [kế hoạch responsive](plan.md), [NFR-01 / REQ-SYSTEM revision 5](../../01-requirements/00-README.md#nfr-01-tương-thích-thiết-bị-và-trình-duyệt). Thay đổi local chưa commit. Người dùng chỉ cho kiểm tra mã/HTTP, không chạy UI trên Chrome.

## Kết quả

| Tiêu chí | Phương pháp hoặc lệnh | Kết quả thực tế | Bằng chứng |
|---|---|---|---|
| Chiều rộng login tablet | Review CSS | Xếp dọc tới 800 px; nhánh 801–850 px cần 720 px nội dung + 48 px padding, nhỏ hơn viewport | src/styles/login.css |
| Vùng chạm và form | Review TSX/CSS | Eye/theme/link ngôn ngữ/khôi phục ít nhất 44 px; Google và email nằm trong hàng flex, không margin âm | LoginForm.tsx và login.css |
| Màn hình rất hẹp/thấp | Review CSS | Label xếp trên input dưới 381 px; màn hình thấp ẩn ảnh trang trí, form còn trong DOM, cho cuộn trang | login.css |
| Khung portfolio/admin | Review CSS | Navigation wrap dưới 681 px, vùng chạm 44 px, min-width 0 và wrap chuỗi dài | global.css |
| Astro/TypeScript và build | npm run check, npm run build | Đạt: 21 files, 0 errors/warnings/hints; Cloudflare build hoàn tất | npm run check; npm run build |
| HTTP và form HTML | npm run test:smoke, kiểm tra HTML server | Đạt: smoke HTTP, viewport, hai form riêng, nút submit liên kết form email và inputMode email trên cả Việt/Anh | Preview local tại 127.0.0.1:4321 |

## Review và bàn giao

Review CSS/TSX là tự kiểm tra, không phải bằng chứng layout hoặc thao tác cảm ứng đã hoạt động trên trình duyệt thực tế. Chưa kiểm thử Safari/iPadOS, xoay thiết bị, zoom 200%, bàn phím ảo, hoặc màn hình thật. Bộ mốc NFR-01 và các luồng editor/chọn bài/xuất bản vẫn phải nghiệm thu khi có môi trường và chức năng tương ứng. Không tuyên bố đã hoàn tất toàn bộ NFR-01.

Kiểm tra đường dẫn docs và git diff --check đạt. Lần kiểm tra HTML đầu tiên dùng regex giả định thứ tự thuộc tính đã thất bại vì React đặt name cuối thẻ input; kiểm tra lại theo từng thuộc tính đã đạt, không cần đổi mã ứng dụng. Preview local đang chạy để người dùng tự xem nếu muốn; không mở Chrome.
