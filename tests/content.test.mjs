import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseContentCommand, parseListQuery, validExternalUrl } from '../src/lib/content/validation.ts';
import { mutateContent, ContentDataError } from '../src/lib/content/repository.ts';
import { contentError, readContentJson } from '../src/lib/content/http.ts';

const item = '20000000-0000-0000-0000-000000000001';
const revision = '30000000-0000-0000-0000-000000000001';
const localized = { title: 'Project', summary: '', body: '**Draft**' };
const command = () => ({ action: 'save', item_id: null, expected_revision_id: null, kind: 'project', vi: localized, en: null, assets: [] });

test('new and existing content keep explicit expected revision; no publication/owner field allowed', () => {
  assert.deepEqual(parseContentCommand(command()), command());
  assert.ok(parseContentCommand({ ...command(), item_id: item, expected_revision_id: revision }));
  for (const invalid of [
    { ...command(), published: true }, { ...command(), owner_id: item },
    { ...command(), item_id: item }, { ...command(), expected_revision_id: revision },
    { ...command(), kind: 'admin' }, { ...command(), item_id: 'bad', expected_revision_id: revision },
    { ...command(), vi: { ...localized, script: '<script>' } },
    { ...command(), vi: { ...localized, title: '   ' } },
    { ...command(), en: { title: '', summary: 'English', body: '' } },
    { ...command(), vi: { ...localized, body: 'x'.repeat(50001) } },
  ]) assert.equal(parseContentCommand(invalid), null);
  assert.ok(parseContentCommand({ action: 'review', item_id: item, expected_revision_id: revision }));
  assert.equal(parseContentCommand({ action: 'review', item_id: item, expected_revision_id: revision, bypass_review: true }), null);
});
test('external attachments reject uploads, embedded credentials, unsafe protocols and missing image descriptions', () => {
  const asset = { kind: 'image', url: 'https://example.com/image.jpg', label_vi: 'Ảnh', label_en: 'Image', alt_vi: 'Ảnh dự án', alt_en: 'Project image' };
  assert.ok(parseContentCommand({ ...command(), assets: [asset] }));
  for (const url of ['http://example.com', 'javascript:alert(1)', 'data:image/png;base64,x', 'https://user:password@example.com', 'https://example.com/a b', 'https://']) {
    assert.equal(validExternalUrl(url), false);
  }
  assert.equal(parseContentCommand({ ...command(), assets: [{ ...asset, alt_en: '' }] }), null);
  assert.equal(parseContentCommand({ ...command(), assets: [{ ...asset, file: 'binary' }] }), null);
  assert.equal(parseContentCommand({ ...command(), assets: Array(21).fill(asset) }), null);
});
test('pagination accepts bounded positive pages and supported type filters', () => {
  assert.deepEqual(parseListQuery(new URLSearchParams()), { page: 1, kind: 'all', pageSize: 20 });
  assert.deepEqual(parseListQuery(new URLSearchParams('page=2&kind=sample')), { page: 2, kind: 'sample', pageSize: 20 });
  for (const query of ['page=0', 'page=-1', 'page=NaN', 'page=1e4', 'page=9999999', 'kind=owner']) {
    assert.equal(parseListQuery(new URLSearchParams(query)), null);
  }
});
test('bounded JSON reads reject wrong MIME, malformed JSON and excess bytes', async () => {
  const body = (value, type = 'application/json') => new Request('https://local.test', { method: 'POST', headers: { 'Content-Type': type }, body: value });
  assert.deepEqual(await readContentJson(body('{"action":"save"}', 'application/json; charset=UTF-8')), { status: 200, value: { action: 'save' } });
  assert.equal((await readContentJson(body('{}', 'application/jsonp'))).status, 415);
  assert.equal((await readContentJson(body('{'))).status, 400);
  assert.equal((await readContentJson(body('x'.repeat(512 * 1024 + 1)))).status, 413);
});
test('save/review call existing SQL routines without replacing stale expected versions', async () => {
  const receipt = { item_id: item, revision_id: revision, revision_number: 1 };
  const client = { rpc: async (name, args) => {
    assert.equal(name, 'save_content_revision');
    assert.equal(args.p_expected_revision_id, revision);
    assert.equal(args.p_item_id, item);
    assert.equal(args.p_en, null);
    assert.deepEqual(args.p_assets, []);
    return { data: receipt, error: null };
  } };
  assert.deepEqual(await mutateContent(client, { ...command(), item_id: item, expected_revision_id: revision }), receipt);
  assert.deepEqual(await mutateContent({ rpc: async (name, args) => {
    assert.equal(name, 'review_english_translation');
    assert.deepEqual(args, { p_item_id: item, p_expected_revision_id: revision });
    return { data: receipt, error: null };
  } }, { action: 'review', item_id: item, expected_revision_id: revision }), receipt);
});
test('SQL errors become safe HTTP statuses without exposing backend details', async () => {
  const client = { rpc: async () => ({ data: null, error: { code: '40001', message: 'private detail' } }) };
  await assert.rejects(mutateContent(client, command()), (error) => error instanceof ContentDataError && error.code === '40001');
  const response = contentError(new ContentDataError('40001'));
  assert.equal(response.status, 409);
  assert.deepEqual(await response.json(), { error: 'conflict' });
  assert.equal(contentError(new ContentDataError('42501')).status, 403);
  assert.equal(contentError(new Error('secret backend information')).status, 503);
});
