# Kiểm chứng dashboard theo tham chiếu

## Căn cứ và mốc đã kiểm tra

Ngày 2026-12-08, [kế hoạch](plan.md), FR-15 và NFR-01. Mã local chưa commit; Supabase cloud/owner chưa xác minh E2E trong phiên này. Không mở Chrome.

## Kết quả

| Tiêu chí | Phương pháp hoặc lệnh | Kết quả thực tế | Bằng chứng |
|---|---|---|---|
| Module đúng đặc tả | test:dashboard | 5/5 đạt | Registry M01–M07, AI giai đoạn cuối, nav locale/active, không có Blog/Analytics/fake counters hoặc AI input |
| Dữ liệu trạng thái | React SSR test | Đạt với dữ liệu kiểm thử | unknown không biến thành unpublished; published/unpublished giữ theo đầu vào DB |
| Video nền | React SSR test + review code | SSR không tải video; có điều kiện motion/data/width và fallback | Playback browser chưa kiểm tra |
| Editor | test:content | 9/9 đạt | Hợp đồng validation/RPC/render giữ nguyên |
| Astro/TypeScript và build | check/build | Đạt: 33 files không lỗi/cảnh báo/hint, Cloudflare server build hoàn tất | npm run check; npm run build |
| Private routes | HTTP local | Đạt: dashboard/content/account/translation/publishing/portfolios/chatbot/attachments không phiên đều 303 về login, giữ locale và private/no-store | npm run test:smoke |

## Review và bàn giao

Đã tự review mã theo tham chiếu, không so sánh screenshot và không nghiệm thu layout/touch/video trên browser/thiết bị thật. Chưa có project Supabase nên đăng nhập Google/email thật và trạng thái release thật chưa thử E2E. Các module planned chỉ là trang trạng thái có giải thích, không ghi đã hoàn thành chức năng.

Lỗi vòng đầu: TypeScript index slug kiểu any và test bỏ qua HTML escape ký tự &. Đã sửa narrowing slug và expected HTML; các test dashboard sau đó đạt. Không thay owner gate hoặc tạo auth bypass để preview.

Trong build đã phát hiện .dev.vars và kiểm tra chỉ có/thiếu: cả SUPABASE_URL và SUPABASE_PUBLISHABLE_KEY đều có giá trị. Không in giá trị, không sửa cấu hình. Các báo cáo trước về chưa có project là trạng thái lịch sử; lần này chưa xác minh migration, owner hoặc Google OAuth thật. HTTP smoke được chỉnh để không gửi credential giả vào project đã cấu hình.

HTTP smoke không gửi credential thử khi form đã nhận cấu hình. Test dashboard 5/5, editor 9/9, Astro check/build và git diff --check đều đạt. Đường dẫn tài liệu local đã kiểm tra. Không kiểm chứng thao tác menu, playback video hoặc layout trên browser/thiết bị thật.
