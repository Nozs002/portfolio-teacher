# Áp dụng responsive cho giao diện hiện có

## Mục tiêu và ngoài phạm vi

Thực hiện [NFR-01](../../01-requirements/00-README.md#nfr-01-tương-thích-thiết-bị-và-trình-duyệt) trên login, khung portfolio và quản trị hiện có. Giữ phong cách giao diện cũ khi đủ chiều rộng; cho phép đổi bố cục trên thiết bị nhỏ. Không thiết kế thêm trang portfolio hoặc editor trong lần thay đổi này.

## Căn cứ duyệt

REQ-SYSTEM revision 5, NFR-01: người dùng yêu cầu tương thích PC, điện thoại, iPad ngày 2026-12-08 và tiếp tục áp dụng sau khi yêu cầu được ghi nhận. Quyền kiểm tra chỉ mã/HTTP theo lựa chọn người dùng trước đó; không mở trình duyệt.

## Nhiệm vụ và phụ thuộc

| Mã | Việc và người phụ trách | Phụ thuộc | Phạm vi sửa | Tiêu chí hoàn thành | Trạng thái |
|---|---|---|---|---|---|
| R01 | Codex sửa độ rộng login tablet | NFR-01 | src/styles/login.css | Loại khoảng 701–767 px không đủ chỗ cho hai cột; xếp dọc tới 800 px | Đã sửa mã |
| R02 | Codex chỉnh form và vùng chạm | R01 | LoginForm.tsx, login.css | Nút chạm ít nhất 44 px; email keyboard; nút submit gắn đúng form, không chồng bằng margin âm | Đã sửa mã |
| R03 | Codex chỉnh khung trang | NFR-01 | global.css | Nav wrap, vùng chạm, nội dung dài và nút quản trị thích nghi | Đã sửa mã |
| R04 | Codex kiểm tra local | R01–R03 | Typecheck/build/HTTP | Không lỗi build, HTML và auth HTTP giữ hợp đồng | Đạt mã/build/HTTP; thiết bị thật chưa kiểm thử |

## Thay đổi và ảnh hưởng

Trước đây login xếp dọc dưới 700 px, nhưng ở nhánh 701–767 px tổng form/ảnh/padding là 768 px; có khả năng tràn. Chuyển ngưỡng xếp dọc tới 800 px. Nút Google từng căn bằng margin âm; chuyển sang hàng flex chứa form Google và nút submit liên kết form email bằng thuộc tính form chuẩn HTML.

Thêm chế độ màn hình thấp: ẩn ảnh trang trí và cho trang cuộn, giữ form trong DOM để đổi hướng không reset trường nhập. Input dùng font 16 px, hỗ trợ bàn phím email, enterKeyHint và scroll margin. Không ghi mật khẩu vào localStorage hoặc tự submit khi đổi hướng.

Khung portfolio/quản trị bổ sung vùng chạm 44 px, wrap điều hướng sớm hơn và xử lý chuỗi dài. Chưa có editor thật, chatbot hoặc nội dung nhúng thật để nghiệm thu các luồng đó.

## Cách kiểm chứng

Chạy npm run check, npm run build và HTTP smoke trên preview mới. Kiểm tra HTML cho liên kết nút submit với form email và metadata viewport. Ghi riêng review CSS với kiểm chứng layout trong trình duyệt: hiện chỉ review mã và HTTP; chưa đánh dấu Safari/iPad/thiết bị thật là đạt. Xem [kiểm chứng](verification.md).
