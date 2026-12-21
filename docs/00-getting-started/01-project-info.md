---
id: base-target-project-info
title: "Thông tin chung của dự án đích"
type: reference
status: draft
updated: '2026-12-08'
---

# Thông tin chung của dự án đích

Trang tra cứu cấu hình cho người và Codex. Giá trị cấu hình được lưu tại [project.json](../../.agent-system/project.json). Repo có khung mã Astro/React (T01); chưa kết nối Supabase hoặc triển khai bên ngoài.

## Config

- `portfolio-teacher` — tên dự án.
- `Phạm Sơn` — khách hàng hoặc stakeholder gửi yêu cầu.
- `Phạm Sơn` — trưởng nhóm.
- Không áp dụng — board Jira chính (dự án không dùng Jira).
- Không áp dụng — board Jira sandbox (dự án không dùng Jira).
- `docs` — thư mục docs vault, tính từ gốc repo nếu dùng đường dẫn nội bộ.
- `VI` / `EN` — ngôn ngữ tài liệu, mặc định `VI` và `EN` theo thứ tự.

## Nhận diện dự án

- Mô tả ngắn — Xây dựng hệ thống portfolio của Phạm Sơn.
- Repo — `https://github.com/Nozs002/portfolio-teacher`
- Nhánh mặc định — `main`

## Cấu hình riêng của repo

| Mục | Giá trị hoặc nguồn cần ghi |
|---|---|
| Công nghệ và phiên bản | Astro `7.4.14`, React `19.3.1`, TypeScript `6.0.3`, adapter Cloudflare `14.4.10`, Wrangler `4.171.1`; nguồn [package.json](../../package.json), [lockfile](../../package-lock.json). Hạ tầng chốt Workers Free + Supabase Free, chưa deploy. |
| Thư mục làm việc | `D:/Workspace/Projects/portfolio-teacher`; `src/`: mã nguồn; `public/`: tài nguyên tĩnh; `scripts/`: kiểm tra HTTP; `docs/`: tài liệu; `.agent-system/`: Base; `.github/workflows/`: CI. |
| Lệnh thiết lập | `npm ci` (Node.js 24.15 trở lên). |
| Lệnh chạy | `npm run dev`, mở `http://127.0.0.1:4321`. |
| Lệnh kiểm thử | `npm run test:dashboard`, `npm run test:content`, `npm run test:auth`, `npm run test:db`, `npm run check`, `npm run build`, `npm run test:smoke` (cần server local đang chạy). Xem [README](../../README.md). |
| Tệp cấu hình môi trường mẫu | [.env.example](../../.env.example), [.dev.vars.example](../../.dev.vars.example); chưa cần giá trị thật cho T01. |
| Quy ước riêng cho Base | Bắt đầu từ [mục lục](../00-INDEX.md), chọn [quy trình](../../.agent-system/workflows/README.md) và dùng các skill Base tương ứng theo [AGENTS.md](../../AGENTS.md). |
| Ngân sách | 0 đồng cho triển khai, database và vận hành; không tự nâng cấp hoặc bật dịch vụ trả phí. Xem [đề xuất deploy](../05-process/free-deployment/design-draft.md). |
| Ràng buộc phát triển | Triển khai trong phạm vi đã duyệt; trao đổi khi thay đổi yêu cầu, thiết kế hoặc quyền thực hiện. Làm việc trên nhánh riêng, đưa thay đổi vào `main` qua PR và giữ bí mật ngoài Git theo [quy tắc Git](../../.agent-system/rules/git-github.md). |

Dẫn tới nguồn xác minh phiên bản, lệnh và cấu hình khi có. Giữ giá trị bí mật trong nơi quản lý bí mật của dự án.

## Điểm vào liên quan

- [Bắt đầu làm việc](00-README.md) để tìm bài thiết lập và cách chạy.
- [Yêu cầu và phạm vi](../01-requirements/00-README.md) để tra mục tiêu, người dùng và tiêu chí nghiệm thu.
- [Kiến trúc hệ thống](../03-architecture/00-README.md) và [bản đồ module](../02-modules/00-MODULE-MAP.md) để tìm thành phần hoặc đặc tả chi tiết.

Khi chuyển trang sang repo đích, điền các trường đã xác minh, cập nhật ngày và chỉnh các liên kết. Với trường tùy chọn như Jira, ghi rõ không áp dụng nếu dự án không dùng.

## Trạng thái kết nối ngày 2026-12-08

Người dùng xác nhận chưa có project Supabase. Database migration/RLS/RPC và mã tích hợp đang ở local; chưa áp dụng lên cloud, chưa có owner thật và chưa thử Google OAuth end-to-end. Repo hiện chỉ có env mẫu. Xem [hướng dẫn tạo/nối Supabase Free](02-supabase-free-setup.md). Cloudflare Workers là nền tảng đã chốt, chưa deploy.

Cập nhật khi điều chỉnh dashboard cùng ngày: .dev.vars hiện đã tồn tại và hai biến SUPABASE_URL/SUPABASE_PUBLISHABLE_KEY đều có giá trị. Chỉ kiểm tra trạng thái, không in hoặc thay khóa. Chưa xác minh kết nối, migration, owner và provider end-to-end; không coi riêng việc có env là đã thiết lập database hoàn tất.

## Ranh giới hiện hành (2026-12-17)

Dự án là CMS nội dung trung tâm; các website portfolio được code/deploy tại repo riêng. Xem [thiết kế đã duyệt](../05-process/content-hub/design-draft.md) và [hợp đồng v1](../03-architecture/01-content-delivery-v1.md).
