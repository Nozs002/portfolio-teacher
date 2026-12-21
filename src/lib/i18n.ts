export const locales = ['vi', 'en'] as const;
export type Locale = (typeof locales)[number];
export const isLocale = (value: string | undefined): value is Locale =>
  locales.some((locale) => locale === value);

export const messages = {
  vi: {
    overview: 'Tổng quan', teaching: 'Giảng dạy', admin: 'Quản trị',
    title: 'Portfolio của Phạm Sơn', teachingTitle: 'Portfolio giảng dạy của Phạm Sơn',
    unpublished: 'Trang chưa được xuất bản',
    description: 'Nội dung portfolio đang được chuẩn bị. Vui lòng quay lại sau.',
    unavailable: 'Khu quản trị chưa sẵn sàng',
    setup: 'Chức năng đăng nhập đang được triển khai. Hiện chưa thể truy cập dữ liệu quản trị.',
    returnHome: 'Về portfolio', language: 'Ngôn ngữ',
  },
  en: {
    overview: 'Overview', teaching: 'Teaching', admin: 'Administration',
    title: 'Phạm Sơn’s portfolio', teachingTitle: 'Phạm Sơn’s teaching portfolio',
    unpublished: 'This page is not published yet',
    description: 'Portfolio content is being prepared. Please check back later.',
    unavailable: 'Administration is not available yet',
    setup: 'Sign-in is being implemented. Administration data cannot be accessed yet.',
    returnHome: 'Back to portfolio', language: 'Language',
  },
} as const;
