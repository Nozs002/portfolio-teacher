import type { Locale } from '../../lib/i18n';
import { adminModuleHref, contentAreas, type AdminModuleId, type ContentArea } from '../../lib/admin/modules';

export default function DashboardNavigation({ locale, active, area }: {
  locale: Locale; active?: AdminModuleId; area?: ContentArea;
}) {
  return <>
    {(Object.keys(contentAreas) as ContentArea[]).map((key) =>
      <a key={key} href={`/admin/content/?lang=${locale}&area=${key}`}
        aria-current={active === 'content' && area === key ? 'page' : undefined}>
        {contentAreas[key].label[locale]}
      </a>,
    )}
    <a href={adminModuleHref('publishing', locale)} aria-current={active === 'publishing' ? 'page' : undefined}>
      {locale === 'vi' ? 'Portfolio & xuất bản' : 'Portfolio & publishing'}
    </a>
  </>;
}
