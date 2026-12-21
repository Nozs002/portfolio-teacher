# Quy chuẩn tài liệu

## Trường điền tự động

- Dùng `{{KEY}}` cho mọi giá trị cần điền trong mẫu và trang cấu hình khởi đầu. Tên khóa dùng chữ cái in hoa, chữ số và dấu gạch dưới, bắt đầu bằng chữ cái. Giữ tên khóa ổn định và dùng cùng khóa cho cùng một giá trị trong một lần tạo tài liệu, ví dụ `{{PROJECT}}` hoặc `{{TEAM_LEAD}}`.
- Có thể đặt trường trong backtick Markdown khi giá trị là lệnh hoặc đường dẫn. Trong YAML, đặt trường chuỗi trong dấu nháy. Khi điền tự động, mã hóa giá trị theo nơi xuất hiện để giữ YAML, bảng và liên kết hợp lệ.
- Tách gợi ý viết khỏi trường điền. Gợi ý dài có thể đặt trong chú thích HTML cạnh trường và bỏ khi tạo tài liệu hoàn chỉnh.
- Quét các tệp mẫu được chọn và trang cấu hình khởi đầu. Tài liệu quy ước có thể chứa ví dụ cú pháp. Trường không có giá trị cần được báo để bổ sung. Chỉ dùng giá trị mặc định hoặc đánh dấu không áp dụng khi đã có quy ước cho trường đó.
- Với thông tin dự án đích, hai giá trị ngôn ngữ mặc định là `VI` và `EN`. Tên board Jira và đường dẫn vault là thông tin cấu hình. Thông tin xác thực, khóa và token được quản lý riêng.

## Tài liệu dự án đích

- Đặc tả làm căn cứ triển khai cần frontmatter gồm `id`, `revision`, `status` và `updated`. Giữ ID ổn định và dùng các trạng thái `draft`, `in-review`, `approved`, `superseded`. Gắn `approved` khi có căn cứ chấp thuận cho đúng revision và phạm vi.
- Kế hoạch triển khai ghi phạm vi được duyệt và tham chiếu đến ID, revision, phần được duyệt, mốc nội dung và nguồn chấp thuận. Khi áp dụng, trình bày căn cứ ở phần nội dung để người đọc có thể lần theo liên kết.
- Đặc tả module cần mục tiêu và phạm vi, hành vi và quy tắc, phụ thuộc liên quan, tiêu chí nghiệm thu và các câu hỏi còn ảnh hưởng đến triển khai. Có thể đổi tên mục, gom nội dung hoặc thêm mục theo dự án. Căn cứ, hợp đồng và bằng chứng liên quan dùng liên kết Markdown tương đối.
- Áp dụng metadata và căn cứ duyệt theo loại tài liệu. Mục lục, hướng dẫn và ghi chú thông thường dùng các trường phù hợp với mục đích của trang.
