import type { Locale } from '../../lib/i18n';
import { adminModules, adminModuleHref, moduleStateLabel, type PortfolioStatuses } from '../../lib/admin/modules';

export default function DashboardHome({ locale, statuses }: { locale: Locale; statuses: PortfolioStatuses }) {
  const vi = locale === 'vi';
  const statusLabel = (state: PortfolioStatuses['overview']) => ({
    vi: { published: 'Đã xuất bản', unpublished: 'Chưa xuất bản', unknown: 'Chưa tải được trạng thái' },
    en: { published: 'Published', unpublished: 'Not published', unknown: 'Status unavailable' },
  })[locale][state];
  return <>
    <section className="dashboard-hero" aria-labelledby="dashboard-title">
      <div className="dashboard-welcome">
        <p className="dashboard-eyebrow">{vi ? 'KHÔNG GIAN QUẢN LÝ CỦA BẠN' : 'YOUR PORTFOLIO WORKSPACE'}</p>
        <h1 id="dashboard-title">{vi ? 'Chào mừng trở lại,' : 'Welcome back,'}<br /><span>Phạm Sơn.</span></h1>
        <p className="dashboard-intro">{vi ? 'Một kho nội dung. Những portfolio phù hợp với từng cơ hội.' : 'One content library. Portfolios tailored to each opportunity.'}</p>
        <div className="dashboard-quick-action dashboard-chat-input">
          <input type="text" aria-label={vi ? 'Lệnh cho trợ lý AI' : 'Command for your AI assistant'} placeholder={vi ? 'Nhập lệnh cho trợ lý AI…' : 'Enter a command for your AI assistant…'} autoComplete="off" aria-describedby="dashboard-chat-status" />
          <button type="button" disabled>{vi ? 'Gửi lệnh' : 'Send'} <span aria-hidden="true">↗</span></button>
        </div>
        <p id="dashboard-chat-status" className="dashboard-release-state">{vi ? 'Chatbot chưa được kết nối.' : 'The chatbot is not connected yet.'}</p>
      </div>
      <div className="dashboard-portfolio-cards">
        {(['overview', 'teaching'] as const).map((slug) => <article className="dashboard-glass-card" key={slug}>
          <span className="dashboard-card-number">{slug === 'overview' ? '01' : '02'}</span>
          <p className="dashboard-release-state">{statusLabel(statuses[slug])}</p>
          <h2>{slug === 'overview' ? vi ? 'Portfolio tổng quan' : 'Overview portfolio' : vi ? 'Portfolio giảng dạy' : 'Teaching portfolio'}</h2>
          <p>{slug === 'overview' ? vi ? 'Giới thiệu năng lực, kinh nghiệm và những sản phẩm bạn đã thực hiện.' : 'Present your skills, experience and completed work.' : vi ? 'Giảng viên, giáo viên STEM và giáo viên dạy lập trình.' : 'Lecturer, STEM educator and coding teacher.'}</p>
          <a href={adminModuleHref('portfolios', locale)}>{vi ? 'Website kết nối' : 'Connected websites'} <span aria-hidden="true">↗</span></a>
        </article>)}
      </div>
    </section>
    <section className="dashboard-module-section" aria-labelledby="modules-title">
      <div className="dashboard-section-heading"><h2 id="modules-title">{vi ? 'Các module quản lý' : 'Management modules'}</h2><p>{vi ? 'Lưu nháp → Xem trước → Xuất bản' : 'Draft → Preview → Publish'}</p></div>
      <div className="dashboard-module-grid">
        {adminModules.map((module) => <a className="dashboard-module-card" key={module.id} href={adminModuleHref(module.id, locale)}>
          <div><span className="dashboard-module-code">{module.code}</span><span className={`dashboard-module-state state-${module.state}`}>{moduleStateLabel(module.state, locale)}</span></div>
          <h3>{module.label[locale]} <span aria-hidden="true">↗</span></h3><p>{module.description[locale]}</p>
        </a>)}
      </div>
    </section>
  </>;
}
