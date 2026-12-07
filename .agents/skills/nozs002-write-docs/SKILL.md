---
name: nozs002-write-docs
description: Viết, cập nhật hoặc rà soát tài liệu kỹ thuật Base và tài liệu dự án đích dùng Base. Chọn mẫu theo repo, áp dụng metadata và kiểm tra liên kết Markdown cho Obsidian và Codex.
---

# Viết tài liệu với Base

## Tài liệu dự án đích

1. Xác định loại tài liệu và vị trí từ mục lục, bản đồ module hoặc quy ước của repo đích. Đọc phần dự án đích trong [quy chuẩn tài liệu](references/document-standard.md).
2. Khi tạo trang mới, chọn mẫu theo loại tài liệu. Đọc mẫu tùy chỉnh tại `.agent-system/templates/custom/<loai>.md` ở gốc repo đích nếu có, sau đó mới xét mẫu mặc định tại `.agent-system/templates/defaults/<loai>.md`. Khi phát triển bộ tài nguyên Base, mẫu mặc định nằm trong `templates/du-an-dich/` của mã nguồn Base. Nếu cả hai mẫu chưa có, dùng quy ước tài liệu hiện có của repo và báo rõ mẫu còn thiếu.
3. Giữ bố cục và mục bổ sung của mẫu tùy chỉnh. Bổ sung các trường và căn cứ bắt buộc theo quy chuẩn nếu mẫu thiếu. Điền liên kết tương đối tính từ vị trí của trang mới và nối trang vào mục lục hoặc bản đồ module. Kiểm tra các liên kết đến nguồn chức năng, căn cứ duyệt và kiểm chứng có liên quan.
4. Với tài liệu đã có, sửa theo yêu cầu và giữ cấu trúc hiện hành. Khi người dùng yêu cầu đổi mẫu cho tài liệu cũ, áp dụng trong phạm vi được giao và giữ ID, căn cứ duyệt cùng các liên kết còn hiệu lực.
