import { defineMiddleware } from 'astro:middleware';
import { createAuthClient, ownerAccess, redirectToLogin } from './lib/auth/server';
import { hasSameOrigin } from './lib/auth/policy';

export const onRequest = defineMiddleware(async (context, next) => {
  const { url } = context;
  let response: Response;
  const protectedApi = url.pathname === '/api/admin' || url.pathname.startsWith('/api/admin/');
  const protectedAdmin = (url.pathname === '/admin' || url.pathname.startsWith('/admin/'))
    && !['/admin/login', '/admin/login/'].includes(url.pathname);
  if (protectedApi && !['GET', 'HEAD'].includes(context.request.method) && !hasSameOrigin(context.request)) {
    response = new Response(null, { status: 403 });
  } else if (protectedAdmin || protectedApi) {
    const client = createAuthClient(context);
    const access = client ? await ownerAccess(client) : { state: 'signed_out' as const };
    if (access.state === 'owner' && client) {
      context.locals.supabase = client;
      context.locals.ownerId = access.user.id;
      response = await next();
    } else if (protectedApi) {
      const status = !client || access.state === 'unavailable' ? 503 : access.state === 'denied' ? 403 : 401;
      response = new Response(JSON.stringify({ error: status === 503 ? 'service_unavailable' : 'access_denied' }), { status, headers: { 'Content-Type': 'application/json' } });
    } else response = redirectToLogin(url.searchParams.get('lang'), access.state === 'denied' ? 'access_denied' : access.state === 'unavailable' ? 'service_unavailable' : undefined);
  } else response = await next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  if (!response.headers.has('Referrer-Policy')) response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (!url.pathname.startsWith('/api/v1/')) response.headers.set('Cache-Control', (url.pathname.startsWith('/admin') || protectedApi || url.pathname.startsWith('/api/auth/'))
    ? 'private, no-store' : 'no-store');
  // Only successful public portfolio routes opt in to indexing.
  if (!response.headers.has('X-Robots-Tag')) response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
});
