import assert from 'node:assert/strict';
const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:4321';
let loginConfigured = false;
const cases = [
  ['/admin/login/', 200, 'Chào mừng trở lại', 'vi'],
  ['/admin/login/?lang=en', 200, 'Welcome Back', 'en'],
];
for (const [path, status, text, lang] of cases) {
  const response = await fetch(new URL(path, base));
  assert.equal(response.status, status, path);
  assert.match(response.headers.get('cache-control') || '', /no-store/, path);
  assert.match(response.headers.get('x-robots-tag') || '', /noindex/, path);
  const html = await response.text();
  assert.ok(html.includes(text), `${path}: missing server-rendered content`);
  assert.ok(html.includes(`lang="${lang}"`), `${path}: wrong language`);
  if (path === '/admin/login/') {
    const button = html.match(/<button[^>]*class="login-submit"[^>]*>/)?.[0];
    assert.ok(button, 'Login submit button missing');
    loginConfigured = !/\bdisabled(?:=|\s|>)/.test(button);
  }
}
for (const [path, expected] of [['/', '/admin/'], ['/admin/', '/admin/login/']]) {
  const response = await fetch(new URL(path, base), { redirect: 'manual' });
  assert.equal(response.status, path === '/admin/' ? 303 : 302);
  assert.equal(response.headers.get('location'), path === '/admin/' ? '/admin/login/?lang=vi' : expected);
}
assert.equal((await fetch(new URL('/fr/', base))).status, 404);
for (const path of ['/login/background.jpg', '/login/illustration.jpg']) {
  const response = await fetch(new URL(path, base));
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get('content-type') || '', /image\/jpeg/, path);
}
const origin = new URL(base).origin;
for (const path of ['/api/auth/password/', '/api/auth/google/', '/api/auth/logout/']) {
  const forbidden = await fetch(new URL(path, base), { method: 'POST', headers: { Origin: 'https://unrelated.example' } });
  assert.equal(forbidden.status, 403);
}
// Never submit test credentials to a configured Supabase project.
if (!loginConfigured) {
  const unavailable = await fetch(new URL('/api/auth/password/', base), { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'email=owner%40example.com&password=example-password&lang=en' });
  assert.equal(unavailable.status, 503);
}
const callback = await fetch(new URL('/api/auth/callback/?lang=en&next=https://unrelated.example', base), { redirect: 'manual' });
assert.equal(callback.status, 303);
assert.equal(callback.headers.get('location'), '/admin/login/?lang=en&error=oauth_failed');
const privateRead = await fetch(new URL('/api/admin/content/?page=1', base));
assert.ok([401,503].includes(privateRead.status));
assert.match(privateRead.headers.get('cache-control') || '', /private, no-store/);
assert.deepEqual(await privateRead.json(), { error: privateRead.status === 503 ? 'service_unavailable' : 'access_denied' });
const privateWrite = await fetch(new URL('/api/admin/content/', base), { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: '{"action":"save"}' });
assert.ok([401,503].includes(privateWrite.status));
const crossOriginWrite = await fetch(new URL('/api/admin/content/', base), { method: 'POST', headers: { Origin: 'https://unrelated.example', 'Content-Type': 'application/json' }, body: '{}' });
assert.equal(crossOriginWrite.status, 403);
console.log('Smoke passed: bilingual login HTML, owner gate, same-origin auth, unavailable configuration, callback redirects and cache headers.');

for (const path of ['/admin/content/', '/admin/account/', '/admin/translation/', '/admin/publishing/', '/admin/portfolios/', '/admin/chatbot/', '/admin/attachments/']) {
  const response = await fetch(new URL(`${path}?lang=en`, base), { redirect: 'manual' });
  assert.equal(response.status, 303, path);
  assert.equal(response.headers.get('location'), '/admin/login/?lang=en', path);
  assert.match(response.headers.get('cache-control') || '', /private, no-store/, path);
}
console.log('Dashboard/private module guards passed; no configured-project credentials submitted.');

for(const path of ['/vi/','/en/','/vi/teaching/','/en/teaching/']) assert.equal((await fetch(new URL(path,base))).status,404);
for(const path of ['/api/v1/portfolios/overview/?locale=fr','/api/v1/portfolios/unknown/?locale=vi']) {
  const response=await fetch(new URL(path,base));assert.equal(response.status,400);
  assert.equal(response.headers.get('access-control-allow-origin'),'*');
}
const preview=await fetch(new URL('/api/v1/preview/',base),{method:'POST',headers:{'Content-Type':'text/plain'},body:'not-a-token'});
assert.equal(preview.status,400);assert.match(preview.headers.get('cache-control'),/no-store/);
for(const path of ['/api/admin/sites/','/api/admin/preview/']) {
  const response=await fetch(new URL(path,base),{method:'POST',headers:{Origin:origin,'Content-Type':'application/x-www-form-urlencoded'},body:'slug=overview&version=1'});
  assert.ok([401,503].includes(response.status));
}
console.log('Content hub routes, cross-origin contract and private preview guards passed.');
