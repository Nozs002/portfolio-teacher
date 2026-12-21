import { createServerClient, parseCookieHeader } from '@supabase/ssr';
import type { APIContext } from 'astro';
import { env } from 'cloudflare:workers';
import { loginLocale, supabaseConfig } from './policy';
export { ownerAccess } from './authorization';

type Context = Pick<APIContext, 'cookies' | 'request' | 'url'>;

export function getAuthConfig() {
  return supabaseConfig(
    env.SUPABASE_URL || import.meta.env.SUPABASE_URL,
    env.SUPABASE_PUBLISHABLE_KEY || import.meta.env.SUPABASE_PUBLISHABLE_KEY,
  );
}

export function createAuthClient(context: Context, config = getAuthConfig()) {
  if (!config) return null;
  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => parseCookieHeader(context.request.headers.get('cookie') || '')
        .map(({ name, value }) => ({ name, value: value || '' })),
      setAll: (cookies) => {
        for (const { name, value, options } of cookies) {
          const { maxAge, expires, ...cookieOptions } = options;
          const lifetime = !value || maxAge === 0 ? { maxAge: 0, expires }
            : name.endsWith('-code-verifier') ? { maxAge: 600 } : {};
          context.cookies.set(name, value, {
            ...cookieOptions, ...lifetime, path: '/', httpOnly: true, sameSite: 'lax', secure: context.url.protocol === 'https:',
          });
        }
      },
    },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(10000) }) },
  });
}

export function redirectToDashboard(context: Context, lang: string) {
  context.cookies.set('portfolio-login-handoff', '1', {
    path: '/admin/', maxAge: 60, httpOnly: true, sameSite: 'lax',
    secure: context.url.protocol === 'https:',
  });
  return new Response(null, { status: 303, headers: { Location: `/admin/?lang=${lang}` } });
}

export function redirectToLogin(lang: unknown, error?: string) {
  const query = new URLSearchParams({ lang: loginLocale(lang) });
  if (error) query.set('error', error);
  return new Response(null, { status: 303, headers: { Location: `/admin/login/?${query}`, 'Cache-Control': 'private, no-store' } });
}

export function authUnavailable() {
  return new Response(JSON.stringify({ error: 'service_unavailable' }), {
    status: 503, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  });
}

export async function readLoginForm(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) return null;
  // Bound reads before parsing to avoid unbounded auth request bodies.
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > 8192) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return new URLSearchParams(new TextDecoder().decode(bytes));
}
