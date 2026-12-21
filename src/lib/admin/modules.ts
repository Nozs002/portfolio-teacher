import type { Locale } from '../i18n';

export type AdminModuleId = 'account' | 'content' | 'attachments' | 'translation' | 'publishing' | 'portfolios' | 'chatbot';
export interface AdminModule {
  id: AdminModuleId;
  code: string;
  label: Record<Locale, string>;
  description: Record<Locale, string>;
  state: 'available' | 'integrated' | 'planned' | 'last';
}

export const adminModules: AdminModule[] = [
  { id: 'account', code: 'M01', state: 'available', label: { vi: 'Tài khoản', en: 'Account' }, description: { vi: 'Phiên đăng nhập và quyền truy cập của chủ sở hữu.', en: 'Owner session and administration access.' } },
  { id: 'content', code: 'M02', state: 'available', label: { vi: 'Kho nội dung', en: 'Content library' }, description: { vi: 'Dự án, kinh nghiệm, thành tích, kết quả và sản phẩm mẫu.', en: 'Projects, experience, achievements, results and sample work.' } },
  { id: 'attachments', code: 'M03', state: 'integrated', label: { vi: 'Đính kèm', en: 'Attachments' }, description: { vi: 'Ảnh, video, PDF và sản phẩm được quản lý bằng liên kết trong từng nội dung.', en: 'Manage image, video, PDF and product links within each content item.' } },
  { id: 'translation', code: 'M04', state: 'planned', label: { vi: 'Hỗ trợ dịch', en: 'Translation' }, description: { vi: 'Tạo bản dịch nháp để bạn chỉnh sửa và duyệt trước khi xuất bản.', en: 'Generate draft translations for you to edit and approve before publication.' } },
  { id: 'publishing', code: 'M05', state: 'available', label: { vi: 'Portfolio & xuất bản', en: 'Publishing' }, description: { vi: 'Chọn bài, sắp xếp, xem trước và xuất bản lên các portfolio được chọn.', en: 'Select, arrange, preview and publish content to selected portfolios.' } },
  { id: 'portfolios', code: 'M06', state: 'available', label: { vi: 'Website kết nối', en: 'Connected websites' }, description: { vi: 'Quản lý mã website, repo, địa chỉ và tích hợp nội dung; giao diện nằm tại từng repo riêng.', en: 'Manage website codes, repositories, URLs and content integration; each design lives in its own repository.' } },
  { id: 'chatbot', code: 'M07', state: 'last', label: { vi: 'Chatbot AI', en: 'AI chatbot' }, description: { vi: 'Module AI sẽ được thiết kế và xây dựng ở giai đoạn cuối.', en: 'The AI module will be designed and built in the final phase.' } },
];

export const adminModuleHref = (id: AdminModuleId, locale: Locale) => id === 'attachments'
  ? `/admin/content/?lang=${locale}#assets-title`
  : `/admin/${id}/?lang=${locale}`;

export const moduleStateLabel = (state: AdminModule['state'], locale: Locale) => ({
  vi: { available: 'Mở module', integrated: 'Trong kho nội dung', planned: 'Đang phát triển', last: 'Giai đoạn cuối' },
  en: { available: 'Open module', integrated: 'In content library', planned: 'In development', last: 'Final phase' },
})[locale][state];

export type PortfolioStatuses = Record<'overview' | 'teaching', 'published' | 'unpublished' | 'unknown'>;

export const contentAreas = {
  profile: { label: { vi: 'Thông tin', en: 'Profile' }, kinds: ['profile'] },
  projects: { label: { vi: 'Dự án', en: 'Projects' }, kinds: ['project', 'sample'] },
  experience: { label: { vi: 'Kinh nghiệm & thành tích', en: 'Experience & achievements' }, kinds: ['experience', 'achievement', 'result'] },
} as const;

export type ContentArea = keyof typeof contentAreas;
export const isContentArea = (value: string | null): value is ContentArea =>
  value !== null && Object.hasOwn(contentAreas, value);
