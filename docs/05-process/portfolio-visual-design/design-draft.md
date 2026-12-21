---
id: DESIGN-PORTFOLIO-VISUAL
revision: 1
status: in-review
updated: '2026-12-17'
---

# Thiết kế các trang portfolio

## D01. Mục tiêu, căn cứ và phạm vi

Nhà tuyển dụng cần nhanh chóng hiểu Phạm Sơn làm gì, xem minh chứng phù hợp và tìm cách liên hệ. Bản thiết kế dựa trên [yêu cầu hệ thống](../../01-requirements/00-README.md) và [M06](../../02-modules/m06-portfolio/README.md). Thiết kế tổng quan trước. Trang giảng dạy có ba mục nghề nghiệp, theo phạm vi hai portfolio đã chốt.

## D02. Bố cục và phong cách

### Tổng quan — hồ sơ cá nhân

Nền kem #F7F5EE, chữ xanh đậm #203B35, điểm nhấn đất nung #954C32. Tiêu đề có chân, nội dung dùng chữ không chân dễ đọc. Ảnh chân dung thật đặt cạnh phần giới thiệu nếu có. Khi thiếu ảnh, phần chữ dùng toàn chiều rộng phù hợp.

```text
Phạm Sơn                 Tổng quan   Giảng dạy   VI / EN
─────────────────────────────────────────────────────────
Phạm Sơn                                 [Ảnh chân dung]
Định vị nghề nghiệp · Giới thiệu ngắn
[Xem sản phẩm nổi bật]  [Xem portfolio giảng dạy]

Sản phẩm nổi bật         [Minh chứng 01] [Minh chứng 02]
Kinh nghiệm             Mốc thời gian · Vai trò · Kết quả
Thành tích              Tên · Đơn vị ghi nhận · Minh chứng
Liên hệ                 Email nghề nghiệp · CV nếu có
```

Mỗi minh chứng ưu tiên giải thích vai trò của Phạm Sơn, sản phẩm đã làm và kết quả quan sát được. Trên điện thoại, giới thiệu và nút chính đứng trước ảnh.

### Giảng dạy — hồ sơ năng lực chuyên môn

Nền xanh nhạt #EDF4FA, chữ xanh mực #17324D, điểm nhấn xanh ngọc đậm #156B67. Dùng kiểu chữ không chân và bố cục theo minh chứng thực hành.

```text
Phạm Sơn · Giảng dạy         Tổng quan                VI / EN
──────────────────────────────────────────────────────────────
Giới thiệu năng lực giảng dạy
[Giảng viên]         [Giáo viên STEM]       [Dạy lập trình]

Giảng viên           Học phần → thiết kế bài học → kết quả
Giáo viên STEM       Bài toán → hoạt động → nguyên mẫu
Dạy lập trình        Mục tiêu → bài tập → chương trình mẫu

Tài liệu và sản phẩm tiêu biểu                         Liên hệ
```

Ba mục là liên kết neo đến các khu vực cùng trang. Mỗi mục có thể chứa nhóm minh chứng riêng. Tư liệu học viên chỉ dùng khi có quyền công khai. Trên điện thoại, các mục và thẻ xếp dọc theo trình tự đọc.

## D03. Dữ liệu, hợp đồng và phụ thuộc

M05 tiếp tục quyết định nội dung và phiên bản xuất bản cho mỗi trang. Tiêu đề, tóm tắt, nội dung và liên kết lấy từ bản đã xuất bản đúng ngôn ngữ. Xem trước dùng chung bố cục với trang công khai. Thiếu minh chứng hoặc liên hệ thì ẩn phần tương ứng. Ảnh, PDF, video dùng URL ngoài. Chuẩn phân nhóm ba hướng giảng dạy cần thống nhất trước khi nối dữ liệu. Dữ liệu hiện hành có khu vực nội dung nhưng chưa có trường phân hướng riêng.

## D04. Tiêu chí nghiệm thu

- Tổng quan dẫn người xem tới sản phẩm và hồ sơ giảng dạy. Mỗi hướng giảng dạy có điểm điều hướng và cách trình bày minh chứng phù hợp.
- Hai ngôn ngữ giữ cùng cấu trúc điều hướng. Bố cục dùng được trên PC, điện thoại và iPad dọc/ngang theo NFR-01.
- Không xuất hiện thông tin hồ sơ hoặc số liệu thiếu căn cứ. Trang công khai chỉ dùng dữ liệu đã xuất bản.

## D05. Giả định và câu hỏi mở

Bản nháp đề xuất bảng màu, cách sắp xếp và cách kể chuyện. Ảnh chân dung, câu định vị, CV, kênh liên hệ và minh chứng cụ thể chờ Phạm Sơn cung cấp hoặc chọn từ kho nội dung. Nếu muốn ba hướng có URL độc lập, cần cập nhật phạm vi và quy tắc xuất bản cho từng trang.

## Phản hồi theo mục

| Mục | Nhận xét | Phản hồi hoặc thay đổi | Tình trạng |
|---|---|---|---|
| D02 | Thiết kế theo ngành nghề | Soạn hai bố cục theo phạm vi đã chốt | Chờ review |

## Chốt bản nháp và tài liệu chính thức

Chưa chốt revision 1. Sau khi duyệt, ưu tiên triển khai trang tổng quan.
