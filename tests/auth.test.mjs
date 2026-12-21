import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasSameOrigin, loginLocale, supabaseConfig } from '../src/lib/auth/policy.ts';
import { ownerAccess } from '../src/lib/auth/authorization.ts';

test('login mutation requires exact same Origin, not null or sibling domain', () => {
  const request = (origin) => new Request('https://portfolio.example/api/auth/password/', {
    method: 'POST', headers: origin === undefined ? {} : { Origin: origin },
  });
  assert.ok(hasSameOrigin(request('https://portfolio.example')));
  for (const origin of [undefined, 'null', 'http://portfolio.example', 'https://portfolio.example.evil', 'https://other.example']) {
    assert.equal(hasSameOrigin(request(origin)), false);
  }
});
test('config and locale fail closed without valid setup', () => {
  assert.equal(supabaseConfig('', ''), null);
  assert.equal(supabaseConfig('javascript:alert(1)', 'fake-key'), null);
  assert.equal(supabaseConfig('https://user:password@example.com', 'fake-key'), null);
  assert.equal(supabaseConfig('http://remote.example', 'fake-key'), null);
  assert.deepEqual(supabaseConfig('http://127.0.0.1:54321', 'fake-test-key'), { url: 'http://127.0.0.1:54321', key: 'fake-test-key' });
  assert.equal(loginLocale('en'), 'en');
  assert.equal(loginLocale('https://evil.example'), 'vi');
});

function client({ user = { id: 'verified-user' }, authError = null, owner = null, lookupError = null, throws = false } = {}) {
  return {
    auth: { getUser: async () => { if (throws) throw new Error('network'); return { data: { user }, error: authError }; } },
    from: (table) => {
      assert.equal(table, 'owner_accounts');
      return { select: (column) => {
        assert.equal(column, 'auth_user_id');
        return { eq: (field, id) => {
          assert.equal(field, 'auth_user_id'); assert.equal(id, user.id);
          return { maybeSingle: async () => ({ data: owner, error: lookupError }) };
        } };
      } };
    },
  };
}
test('verified login without an owner row never grants administration', async () => {
  assert.equal((await ownerAccess(client())).state, 'denied');
});
test('missing/invalid auth never trusts local session claims', async () => {
  assert.equal((await ownerAccess(client({ user: null }))).state, 'signed_out');
  assert.equal((await ownerAccess(client({ authError: new Error('invalid JWT') }))).state, 'signed_out');
});
test('database or network failure never grants administration', async () => {
  assert.equal((await ownerAccess(client({ lookupError: new Error('database offline') }))).state, 'unavailable');
  assert.equal((await ownerAccess(client({ throws: true }))).state, 'unavailable');
});
test('only verified user plus matching RLS owner lookup grants access', async () => {
  assert.deepEqual(await ownerAccess(client({ owner: { auth_user_id: 'verified-user' } })), {
    state: 'owner', user: { id: 'verified-user' },
  });
});
