import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import DashboardHome from '../src/components/admin/DashboardHome';
import DashboardNavigation from '../src/components/admin/DashboardNavigation';
import DashboardBackground from '../src/components/admin/DashboardBackground';
import { adminModules, adminModuleHref } from '../src/lib/admin/modules';

test('dashboard registry has exactly the seven new specification modules', () => {
  assert.deepEqual(adminModules.map((module) => module.code), ['M01','M02','M03','M04','M05','M06','M07']);
  assert.equal(new Set(adminModules.map((module) => module.id)).size, 7);
  assert.equal(adminModules.find((module) => module.id === 'chatbot')?.state, 'last');
  assert.equal(adminModuleHref('content', 'en'), '/admin/content/?lang=en');
  assert.equal(adminModuleHref('attachments', 'vi'), '/admin/content/?lang=vi#assets-title');
});

test('dashboard reserves the private AI area and keeps the content library accessible', () => {
  const html = renderToString(<DashboardHome locale="vi" statuses={{ overview: 'unknown', teaching: 'unknown' }} />);
  assert.ok(html.includes('Chào mừng trở lại,'));
  assert.ok(html.includes('href="/admin/content/?lang=vi"'));
  for (const module of adminModules) assert.ok(html.includes(module.label.vi.replaceAll('&', '&amp;')));
  for (const obsolete of ['Blog', 'Thống kê', 'Nhật ký', '42,500', 'Sara Klein']) assert.ok(!html.includes(obsolete));
  assert.ok(html.includes('aria-label="Lệnh cho trợ lý AI"'));
  assert.match(html, /<button[^>]*disabled[^>]*>Gửi lệnh/);
  assert.ok(html.includes('Giai đoạn cuối'));
});

test('publication badges reflect passed database state and unknown never becomes unpublished', () => {
  const unavailable = renderToString(<DashboardHome locale="en" statuses={{ overview: 'unknown', teaching: 'unknown' }} />);
  assert.ok(unavailable.includes('Status unavailable'));
  assert.ok(!unavailable.includes('Not published'));
  const known = renderToString(<DashboardHome locale="en" statuses={{ overview: 'published', teaching: 'unpublished' }} />);
  assert.ok(known.includes('Published'));
  assert.ok(known.includes('Not published'));
});

test('navigation keeps locale, active module and new specification destinations', () => {
  const html = renderToString(<DashboardNavigation locale="en" active="content" area="projects" />);
  assert.ok(html.includes('href="/admin/content/?lang=en&amp;area=projects" aria-current="page"'));
  assert.ok(html.includes('/admin/publishing/?lang=en'));
  assert.ok(!html.includes('/admin/chatbot/?lang=en'));
  assert.ok(html.includes('area=profile') && html.includes('area=experience'));
  assert.ok(!html.includes('/dashboard/blog'));
  assert.ok(!html.includes('/dashboard/contacts'));
});

test('decorative video is not loaded by SSR before motion/data/viewport preferences are known', () => {
  const html = renderToString(<DashboardBackground />);
  assert.ok(html.includes('aria-hidden="true"'));
  assert.ok(!html.includes('<video'));
  assert.ok(!html.includes('cloudfront.net'));
});
