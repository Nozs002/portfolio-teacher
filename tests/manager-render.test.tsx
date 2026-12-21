import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import ContentManager from '../src/components/admin/ContentManager';

test('empty owner library renders real empty state and both language editors', () => {
  const html = renderToString(<ContentManager locale="vi" initialData={{ items: [], total: 0, page: 1, pageSize: 20 }} />);
  assert.ok(html.includes('Chưa có nội dung trong danh sách này.'));
  assert.ok(html.includes('Tiếng Việt') && html.includes('English'));
  assert.ok(html.includes('Lưu nháp') && html.includes('Duyệt bản Anh đã lưu'));
  assert.ok(!html.includes('type="file"'));
});
test('failed initial database load shows retry rather than fabricated empty data', () => {
  const html = renderToString(<ContentManager locale="en" initialData={null} />);
  assert.ok(html.includes('Unable to load data.'));
  assert.ok(html.includes('Reload list'));
  assert.ok(!html.includes('No content in this list yet.'));
});
test('stored titles are escaped and review status comes from saved data', () => {
  const html = renderToString(<ContentManager locale="en" initialData={{
    items: [{ id: 'item', revision_id: 'revision', kind: 'project', title_vi: 'Dự án', title_en: '<img src=x onerror=alert(1)>', en_reviewed: true }],
    total: 21, page: 2, pageSize: 20,
  }} />);
  assert.ok(!html.includes('<img src=x'));
  assert.ok(html.includes('&lt;img'));
  assert.ok(html.includes('English reviewed'));
  assert.ok(html.includes('21'));
});
