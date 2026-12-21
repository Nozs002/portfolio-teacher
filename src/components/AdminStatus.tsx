import type { Locale } from '../lib/i18n';
import { messages } from '../lib/i18n';

export default function AdminStatus({ locale }: { locale: Locale }) {
  const t = messages[locale];
  return <section className="status-panel">
    <p className="eyebrow">{t.admin}</p>
    <h1>{t.unavailable}</h1>
    <p>{t.setup}</p>
    <a className="button-link" href={`/${locale}/`}>{t.returnHome}</a>
  </section>;
}
