---
id: REVIEW-REFERENCE-PORTFOLIO
revision: 1
status: draft
updated: '2026-12-07'
---

# Đánh giá dự án tham khảo my-portfolio

## Căn cứ và giới hạn

Người dùng cung cấp `D:/Workspace/Projects/my-portfolio` làm dự án có ý tưởng tương tự trong chat ngày 2026-12-07. Chỉ đọc mã và tài liệu chọn lọc, chưa chạy build/test hoặc xác minh dịch vụ đang hoạt động. Không sửa dự án tham khảo, không đọc hoặc sao chép `.env` và không chuyển dữ liệu tài khoản.

## Hiện trạng quan sát

| Nguồn tính từ gốc my-portfolio | Quan sát |
|---|---|
| package.json | Next.js, React, TypeScript, NextAuth, Prisma, bcrypt, Nodemailer; có Three/Fiber/Drei. Script test hiện chỉ báo chưa cấu hình |
| prisma/schema.prisma | MongoDB; User, Profile, Experience, Education, Skill, Certificate, Project, ProjectVersion, ContactMessage, AuditLog, AnalyticsMetric |
| src/app/api/auth/[...nextauth]/route.ts | Có đăng nhập Google theo email quản trị cấu hình và credentials username/mật khẩu, kiểm tra passwordVersion khi làm mới token |
| src/app/admin/*/page.tsx | Có trang đăng nhập, quên và đặt lại mật khẩu |
| src/app/page.tsx | Trang demo thông báo và đổi theme; chưa phải portfolio công khai hoàn chỉnh |
| src/app/dashboard/page.tsx | Giao diện chào chủ sở hữu, ô hỏi AI và card minh họa; chưa chứng minh có xử lý chatbot hoặc CRUD từ màn hình này |
| src/components/dashboard/DashboardNavbar.tsx | Có điều hướng hồ sơ, dự án, blog, liên hệ, thống kê và nhật ký; liên kết điều hướng không chứng minh các trang đích đã được triển khai |
| docs/ui/ui-guidelines.md | Định hướng light/dark và glassmorphism, design tokens; chỉ dùng tham khảo, không áp đặt cho hai portfolio nghề nghiệp mới |
| README.md, docs/requirements/prd.md | Mô tả CMS, versioning, lịch xuất bản, AI, analytics rộng hơn phần mã đã kiểm tra; không coi mô tả là chức năng đã hoàn tất |

## Đề xuất kế thừa

- M01: tham khảo UX đăng nhập, hết phiên và khôi phục; triển khai trên Supabase Auth thay NextAuth/Prisma. Dùng email/mật khẩu theo yêu cầu mới, không tự mang username riêng sang.
- M02: tham khảo trường dữ liệu Profile, Experience, Project và Certificate. Ánh xạ sang năm loại nội dung đã chốt; bổ sung Việt–Anh và trạng thái rà soát dịch.
- M03: tham khảo các trường avatarUrl, cvUrl, thumbnail, images và liveUrl; chỉ lưu URL, không tích hợp upload Cloudinary hoặc Storage.
- M05: tham khảo ý tưởng ProjectVersion nhưng thiết kế lại thành bản nội dung bất biến và bản xuất bản riêng mỗi portfolio. Schema cũ chưa đủ để chứng minh cập nhật có chọn trang và giữ bản cũ độc lập.
- M06: tham khảo cách tổ chức CSS/tokens và điều hướng responsive. Thiết kế mới từng trang, không sao chép giao diện demo hoặc mặc định thêm 3D, dark mode.
- M07: giữ làm cuối. Không coi ô Hỏi AI trong dashboard hay mô tả README là chatbot đã hoạt động.

## Phần không tự chuyển thành yêu cầu mới

Blog, lịch xuất bản tự động, contact form, analytics, audit dashboard, rollback bằng UI, 3D và theme sáng/tối trong dự án cũ chưa được đưa vào phạm vi mới. Chỉ bổ sung khi được thống nhất. Không sao chép nguyên dependency tree, phiên bản hoặc auth/database stack cũ.

## Hướng tiếp theo

1. Chốt framework/render và đường dẫn song ngữ, bảo đảm trang portfolio có nội dung HTML phù hợp cho nhà tuyển dụng và chia sẻ liên kết.
2. Thiết kế schema PostgreSQL, RLS, danh tính chủ sở hữu và giao dịch xuất bản theo trang.
3. Thiết kế wireframe tổng quan, quản trị và trang giảng dạy; tham khảo bố cục cũ khi phù hợp.
4. Lập kế hoạch có tiêu chí nghiệm thu; sau đó mới triển khai theo phạm vi được duyệt. Chatbot làm cuối.

Xem [kiến trúc hiện tại](../../03-architecture/00-README.md), [module](../../02-modules/00-MODULE-MAP.md) và [đề xuất deploy](design-draft.md).
