import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';

let db;
const OWNER = '20000000-0000-0000-0000-000000000001';
const OTHER = '20000000-0000-0000-0000-000000000002';
const OVERVIEW = '10000000-0000-0000-0000-000000000001';
const TEACHING = '10000000-0000-0000-0000-000000000002';
// Emulate only Supabase's DB identity boundary. OAuth/JWT verification and the
// Supabase HTTP API must be tested separately against the full Supabase stack.
before(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
    insert into auth.users values ('${OWNER}'),('${OTHER}');
  `);
  await db.exec(await readFile(new URL('../supabase/migrations/202612080001_portfolio.sql', import.meta.url), 'utf8'));
  await db.exec(await readFile(new URL('../supabase/migrations/202612170001_content_hub.sql', import.meta.url), 'utf8'));
  await db.query('insert into public.owner_accounts(auth_user_id) values($1)', [OWNER]);
});
after(async () => { await db?.close(); });

async function as(role, uid, work) {
  assert.ok(['anon', 'authenticated'].includes(role));
  await db.exec('begin');
  try {
    await db.exec(`set local role ${role}`);
    await db.query("select set_config('request.jwt.claim.sub',$1,true)", [uid || '']);
    const result = await work();
    await db.exec('commit');
    return result;
  } catch (error) {
    await db.exec('rollback');
    throw error;
  }
}
const owner = (work) => as('authenticated', OWNER, work);
const anon = (work) => as('anon', null, work);
async function scalar(sql, args = []) {
  return (await db.query(sql, args)).rows[0].value;
}
const localized = (title) => ({ title, summary: 'Summary', body: 'Body text' });
const config = (revision) => ({ entries: [{ section: 'projects', revision_id: revision }] });
const target = (portfolio, draftVersion, release = null) => ({
  portfolio_id: portfolio, expected_release_id: release, expected_draft_version: draftVersion,
});
const save = (item = null, expected = null, vi = localized('Dự án'), en = localized('Project'), assets = []) =>
  owner(() => scalar('select public.save_content_revision($1,$2,$3,$4::jsonb,$5::jsonb,$6::jsonb) as value',
    [item, expected, 'project', JSON.stringify(vi), en === null ? null : JSON.stringify(en), JSON.stringify(assets)]));
const review = (item, revision) => owner(() => scalar('select public.review_english_translation($1,$2) as value', [item, revision]));
const draft = (portfolio, version, body) => owner(() => scalar('select public.save_portfolio_draft($1,$2,$3::jsonb) as value', [portfolio, version, JSON.stringify(body)]));
const publish = (targets, key = randomUUID()) => owner(() => scalar('select public.publish_portfolios($1::jsonb,$2) as value', [JSON.stringify(targets), key]));
const read = (slug, locale = 'vi') => anon(() => scalar('select public.get_public_portfolio($1,$2) as value', [slug, locale]));
const sqlError = (code, message) => (error) => {
  assert.equal(error.code, code);
  if (message) assert.match(error.message, message);
  return true;
};

test('portfolio migration, RLS and publication lifecycle', async (t) => {
  let first, approved, next, nextApproved, overviewRelease, teachingRelease;
  let ovVersion = 1, teachVersion = 1;
  await t.test('starts unpublished and seeds no public profile', async () => {
    assert.equal(await read('overview'), null);
    assert.equal(await read('teaching', 'en'), null);
    assert.equal(await scalar('select count(*)::int as value from public.content_items'), 0);
  });
  await t.test('all application tables have RLS, mutation grants are absent', async () => {
    const tables = await db.query("select c.relname,c.relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r'");
    assert.equal(tables.rows.length, 12);
    assert.ok(tables.rows.every((r) => r.relrowsecurity));
    const result = await db.query("select table_name, privilege_type from information_schema.role_table_grants where grantee in ('anon','authenticated') and table_schema='public' and privilege_type <> 'SELECT'");
    assert.deepEqual(result.rows, []);
  });
  await t.test('anon cannot read drafts or call mutation/preview RPCs', async () => {
    await assert.rejects(anon(() => db.query('select * from public.content_revisions')), sqlError('42501'));
    await assert.rejects(anon(() => db.query('select public.preview_portfolio($1,1,$2)', [OVERVIEW, 'vi'])), sqlError('42501'));
    await assert.rejects(anon(() => db.query('select public.publish_portfolios($1::jsonb,$2)', ['[]', randomUUID()])), sqlError('42501'));
  });
  await t.test('authenticated stranger cannot assume ownership or write', async () => {
    assert.equal(await as('authenticated', OTHER, () => scalar('select count(*)::int as value from public.owner_accounts')), 0);
    await assert.rejects(as('authenticated', OTHER, () => db.query('insert into public.owner_accounts(auth_user_id) values($1)', [OTHER])), sqlError('42501'));
    await assert.rejects(as('authenticated', OTHER, () => db.query('select public.save_content_revision(null,null,$1,$2::jsonb)', ['project', JSON.stringify(localized('Not owner'))])), sqlError('42501', /owner_required/));
    await assert.rejects(as('authenticated', null, () => db.query('select public.save_portfolio_draft($1,1,$2::jsonb)', [OVERVIEW, '{"entries":[]}'])), sqlError('42501'));
  });
  await t.test('save immutable draft, reject unsupported fields and unsafe URL', async () => {
    first = await save(null, null, localized('Bản Việt 1'), localized('English 1'), [{
      kind: 'pdf', url: 'https://example.com/sample.pdf', label_vi: 'Tài liệu', label_en: 'Document', alt_vi: '', alt_en: '',
    }]);
    assert.equal(first.revision_number, 1);
    assert.equal(await read('overview'), null);
    await assert.rejects(save(null, null, { ...localized('Invalid'), admin: true }), sqlError('22023'));
    await assert.rejects(save(null, null, localized('Bad URL'), null, [{
      kind: 'image', url: 'javascript:alert(1)', label_vi: 'Ảnh', label_en: 'Image', alt_vi: 'Ảnh', alt_en: 'Image',
    }]), sqlError('23514'));
    assert.equal(await scalar('select count(*)::int as value from public.content_items'), 1);
    await assert.rejects(owner(() => db.query('update public.content_revisions set revision_number=99')), sqlError('42501'));
    await assert.rejects(db.query('update public.revision_localizations set title=$1 where revision_id=$2', ['Overwrite', first.revision_id]), sqlError('55000'));
  });
  await t.test('preview is owner-only; unreviewed English cannot publish', async () => {
    ovVersion = await draft(OVERVIEW, ovVersion, config(first.revision_id));
    const preview = await owner(() => scalar('select public.preview_portfolio($1,$2,$3) as value', [OVERVIEW, ovVersion, 'en']));
    assert.equal(preview.entries[0].title, 'English 1');
    await assert.rejects(as('authenticated', OTHER, () => db.query('select public.preview_portfolio($1,$2,$3)', [OVERVIEW, ovVersion, 'vi'])), sqlError('42501'));
    await assert.rejects(publish([target(OVERVIEW, ovVersion)]), sqlError('22023', /translation_review_required/));
    assert.equal(await read('overview'), null);
  });
  await t.test('review creates new revision and publishes both selected pages', async () => {
    approved = await review(first.item_id, first.revision_id);
    assert.notEqual(approved.revision_id, first.revision_id);
    ovVersion = await draft(OVERVIEW, ovVersion, config(approved.revision_id));
    teachVersion = await draft(TEACHING, teachVersion, config(approved.revision_id));
    const releases = await publish([target(OVERVIEW, ovVersion), target(TEACHING, teachVersion)]);
    overviewRelease = releases.find((r) => r.portfolio_id === OVERVIEW).release_id;
    teachingRelease = releases.find((r) => r.portfolio_id === TEACHING).release_id;
    assert.equal((await read('overview')).entries[0].title, 'Bản Việt 1');
    assert.equal((await read('teaching', 'en')).entries[0].title, 'English 1');
    assert.equal((await read('overview')).entries[0].assets[0].url, 'https://example.com/sample.pdf');
  });
  await t.test('published revisions and assets cannot be modified even by privileged SQL', async () => {
    await assert.rejects(db.query('delete from public.content_revisions where id=$1', [approved.revision_id]), sqlError('55000'));
    await assert.rejects(db.query('update public.external_assets set url=$1', ['https://example.com/changed.pdf']), sqlError('55000'));
    assert.equal((await read('overview')).entries[0].assets[0].url, 'https://example.com/sample.pdf');
  });
  await t.test('stale editor and draft updates return conflict', async () => {
    await assert.rejects(save(first.item_id, first.revision_id), sqlError('40001', /revision_conflict/));
    await assert.rejects(draft(OVERVIEW, 1, config(approved.revision_id)), sqlError('40001', /draft_conflict/));
    next = await save(first.item_id, approved.revision_id, localized('Bản Việt 2'), localized('English 2'));
    assert.equal((await read('overview')).entries[0].title, 'Bản Việt 1');
    ovVersion = await draft(OVERVIEW, ovVersion, config(next.revision_id));
    await assert.rejects(publish([target(OVERVIEW, ovVersion, overviewRelease)]), sqlError('22023', /translation_review_required/));
    nextApproved = await review(first.item_id, next.revision_id);
    ovVersion = await draft(OVERVIEW, ovVersion, config(nextApproved.revision_id));
  });
  await t.test('transaction rolls back first page when later page has stale release', async () => {
    const before = await scalar('select count(*)::int as value from public.portfolio_releases');
    await assert.rejects(publish([
      target(OVERVIEW, ovVersion, overviewRelease), target(TEACHING, teachVersion, randomUUID()),
    ]), sqlError('40001', /publish_conflict/));
    assert.equal(await scalar('select count(*)::int as value from public.portfolio_releases'), before);
    assert.equal((await read('overview')).release_id, overviewRelease);
    assert.equal((await read('teaching')).release_id, teachingRelease);
  });
  await t.test('selected-page publication preserves old page; retry is idempotent', async () => {
    const targets = [target(OVERVIEW, ovVersion, overviewRelease)];
    const key = randomUUID();
    const result = await publish(targets, key);
    const before = await scalar('select count(*)::int as value from public.portfolio_releases');
    assert.deepEqual(await publish(targets, key), result);
    assert.equal(await scalar('select count(*)::int as value from public.portfolio_releases'), before);
    assert.equal((await read('overview')).entries[0].title, 'Bản Việt 2');
    assert.equal((await read('teaching')).entries[0].title, 'Bản Việt 1');
    await assert.rejects(publish([target(TEACHING, teachVersion, teachingRelease)], key), sqlError('40001', /idempotency_conflict/));
    await assert.rejects(publish(targets), sqlError('40001', /publish_conflict/));
    overviewRelease = result[0].release_id;
  });
  await t.test('old raw releases remain private, invalid locale/config/targets rejected', async () => {
    await assert.rejects(anon(() => db.query('select * from public.portfolio_releases')), sqlError('42501'));
    assert.equal(await as('authenticated', OTHER, () => scalar('select count(*)::int as value from public.content_revisions')), 0);
    await assert.rejects(read('overview', 'fr'), sqlError('22023'));
    await assert.rejects(draft(OVERVIEW, ovVersion, { entries: [{ section: 'invalid', revision_id: approved.revision_id }] }), sqlError('22023'));
    await assert.rejects(publish([target(OVERVIEW, ovVersion, overviewRelease), target(OVERVIEW, ovVersion, overviewRelease)]), sqlError('22023'));
    await assert.rejects(draft(OVERVIEW, ovVersion, { entries: [...config(approved.revision_id).entries, ...config(nextApproved.revision_id).entries] }), sqlError('22023'));
  });
  await t.test('missing English cannot be reviewed or published', async () => {
    const viOnly = await save(null, null, localized('Chỉ Việt'), null);
    await assert.rejects(review(viOnly.item_id, viOnly.revision_id), sqlError('22023', /both_languages_required/));
  });
  await t.test('source-only edit keeps reviewed English wording but invalidates approval', async () => {
    const viEdited = await save(first.item_id, nextApproved.revision_id, localized('Bản Việt 3'), null);
    const en = await owner(() => db.query("select title,review_state from public.revision_localizations where revision_id=$1 and locale='en'", [viEdited.revision_id]));
    assert.deepEqual(en.rows, [{ title: 'English 2', review_state: 'draft' }]);
    assert.equal((await read('overview')).entries[0].title, 'Bản Việt 2');
    assert.equal((await read('teaching')).entries[0].title, 'Bản Việt 1');
  });
});


test('connected site settings and scoped expiring preview capabilities', async () => {
  await assert.rejects(as('authenticated',OTHER,()=>db.query("select public.save_portfolio_site('overview',1,null,null,null)")),sqlError('42501'));
  await assert.rejects(owner(()=>db.query("select public.save_portfolio_site('overview',1,'http://insecure.test',null,null)")),sqlError('22023'));
  const version=await owner(()=>scalar("select public.save_portfolio_site('overview',1,'https://portfolio.example',null,'https://portfolio.example/preview/') as value"));
  assert.equal(version,2);
  await assert.rejects(owner(()=>db.query("select public.save_portfolio_site('overview',1,null,null,null)")),sqlError('40001'));
  const draftVersion=await scalar('select version as value from public.portfolio_drafts where portfolio_id=$1',[OVERVIEW]);
  await assert.rejects(anon(()=>db.query("select public.issue_portfolio_preview('overview',$1,'vi')",[draftVersion])),sqlError('42501'));
  await assert.rejects(as('authenticated',OTHER,()=>db.query("select public.issue_portfolio_preview('overview',$1,'vi')",[draftVersion])),sqlError('42501'));
  const issue=await owner(()=>scalar("select public.issue_portfolio_preview('overview',$1,'vi') as value",[draftVersion]));
  assert.match(issue.token,/^[a-f0-9]{64}$/);
  const readToken=(token)=>anon(()=>scalar('select public.read_portfolio_preview($1) as value',[token]));
  const snapshot=await readToken(issue.token);
  assert.equal(snapshot.slug,'overview');assert.equal(snapshot.locale,'vi');assert.equal(snapshot.preview,true);
  assert.equal(snapshot.schema_version,1);
  await assert.rejects(owner(()=>db.query("select public.issue_portfolio_preview('overview',$1,'vi')",[draftVersion-1])),sqlError('40001'));
  const originalConfig=await scalar('select config as value from public.portfolio_drafts where portfolio_id=$1',[OVERVIEW]);
  await draft(OVERVIEW,draftVersion,{entries:[]});
  assert.deepEqual(await readToken(issue.token),snapshot,'issued preview must stay on the original draft snapshot');
  await draft(OVERVIEW,draftVersion+1,originalConfig);
  assert.equal(await readToken('0'.repeat(64)),null);
  await assert.rejects(anon(()=>db.query('select * from portfolio_private.preview_tokens')),sqlError('42501'));
  await assert.rejects(owner(()=>db.query('select * from portfolio_private.preview_tokens')),sqlError('42501'));
  await db.exec("update portfolio_private.preview_tokens set expires_at=now()-interval '1 second'");
  assert.equal(await readToken(issue.token),null);
  assert.equal((await read('teaching')).entries[0].title,'Bản Việt 1');
});
