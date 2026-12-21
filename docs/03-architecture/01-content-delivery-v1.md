---
id: CONTRACT-CONTENT-V1
revision: 1
status: approved
updated: '2026-12-17'
---

# Hợp đồng phân phối nội dung v1

Căn cứ [DESIGN-CONTENT-HUB revision 1](../05-process/content-hub/design-draft.md). CMS và mỗi website deploy riêng; website không cần Supabase key, session owner hoặc quyền ghi. CMS là chủ sở hữu migrations và schema database; các repo website không chạy migration riêng lên database này.

## Đọc công khai

`GET https://<CMS_HOST>/api/v1/portfolios/overview/?locale=vi` (mã `overview` hoặc `teaching`, locale `vi` hoặc `en` bắt buộc).

```json
{
  "schema_version": 1,
  "slug": "overview",
  "locale": "vi",
  "release_id": "uuid",
  "entries": [{
    "revision_id": "uuid",
    "section": "projects",
    "title": "Tên dự án",
    "summary": "Tóm tắt",
    "body_markdown": "Nội dung",
    "assets": [{"kind":"pdf","url":"https://example.com/cv.pdf","metadata":{"label_vi":"CV","label_en":"CV","alt_vi":"","alt_en":""}}]
  }]
}
```

Entries giữ đúng thứ tự đã chọn; section gồm profile/projects/experience/achievements/results/samples. Asset kind image/video/pdf/product. Metadata là nhãn/alt Việt–Anh; không trả HTML tùy ý. `template_key` trong database cũ chỉ là metadata tương thích, không điều khiển giao diện website nữa và không nằm trong API v1.

HTTP 200 thành công, 400 mã/ngôn ngữ sai, 404 chưa xuất bản, 503 cấu hình/kết nối lỗi. Lỗi trả `{ "error": "..." }`, không đổi thành portfolio rỗng hay nội dung giả. CORS `*` chỉ cho dữ liệu đọc công khai, không gửi cookie. Cache 200: `public, max-age=30`; lỗi no-store. Website đọc lúc request hoặc client fetch, không chỉ đọc khi build; cache phía website tối đa 30 giây. Nếu kết hợp nhiều lớp cache, tổng độ trễ có thể lớn hơn 30 giây; khi cần cập nhật ngay dùng fetch no-store và tắt cache website.

## Xem trước trên giao diện riêng

1. Owner lưu bản nháp rồi chọn Preview VI/EN trong `/admin/publishing/`.
2. POST nội bộ `/api/admin/preview/` kiểm tra phiên/Origin và gọi `issue_portfolio_preview(slug, expected_version, locale)`.
3. Server chuyển tới `preview_url?locale=vi#previewToken=<token>`. Token là capability riêng tư: ai giữ token đọc được snapshot đó trong 10 phút. Không đưa vào query string, log, analytics hoặc localStorage; không chia sẻ liên kết xem trước.
4. Trang `/preview/` của repo website lấy token từ fragment, xóa fragment bằng `history.replaceState`, rồi POST token dạng `text/plain` tới `/api/v1/preview/` (credentials omit, cache no-store).
5. Kết quả có schema_version, slug, locale, preview=true, draft_version, entries. Website kiểm tra slug đúng website của mình rồi render bằng cùng component như trang công khai; noindex và no-store. Không gửi token đến bên thứ ba. Preview layout không tải analytics hoặc script ngoài.

```js
const token = new URLSearchParams(location.hash.slice(1)).get('previewToken');
history.replaceState(null, '', location.pathname + location.search);
const response = await fetch(`${CMS_URL}/api/v1/preview/`, {
  method: 'POST', headers: { 'Content-Type': 'text/plain' },
  credentials: 'omit', cache: 'no-store', body: token || ''
});
if (!response.ok) throw new Error('Preview unavailable or expired');
const draft = await response.json();
if (draft.schema_version !== 1 || draft.slug !== WEBSITE_CODE || !draft.preview) throw new Error('Wrong preview target');
// Render draft.entries with this website's own components.
```

Token mới lấy snapshot đúng draft_version tại thời điểm phát hành; sửa nháp sau đó không đổi snapshot cũ. Hết hạn tạo link mới, không tự chuyển sang nội dung công khai. Token lưu dạng SHA-256 trong schema private, không cấp SELECT cho anon hoặc owner client. HTTP token sai/hết hạn 404, định dạng sai 400, content-type sai 415, database lỗi 503; tất cả no-store. CORS không cấp quyền đọc nháp: token có entropy cao là quyền đọc snapshot. Không tự fetch preview_url từ backend, chỉ điều hướng trình duyệt.

## Tương thích và sở hữu triển khai

Các thay đổi phá vỡ cấu trúc tạo `/api/v2/`; website kiểm tra schema_version, xử lý section chưa biết an toàn. Nội dung Markdown phải escape hoặc sanitize; không chèn trực tiếp HTML hoặc iframe từ URL không kiểm tra. Mọi thao tác quản trị vẫn chỉ ở CMS. Hợp đồng không bảo đảm ảnh/PDF/video ngoài luôn khả dụng.

Chưa tạo hoặc deploy các repo portfolio, chưa gắn URL thật. Kết nối Supabase cloud mới cần migration bổ sung [202612170001_content_hub.sql](../../supabase/migrations/202612170001_content_hub.sql) sau migration ban đầu. Không chạy lại migration cũ hoặc ghi đè dữ liệu.
