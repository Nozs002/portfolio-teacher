import type { APIRoute } from 'astro';
import { hasSameOrigin, loginLocale } from '../../../lib/auth/policy';
import { createAuthClient, getAuthConfig, readLoginForm, redirectToLogin } from '../../../lib/auth/server';

export const POST: APIRoute = async (context) => {
  if (!hasSameOrigin(context.request)) return new Response(null, { status: 403 });
  const form = await readLoginForm(context.request);
  if (!form) return redirectToLogin('vi', 'invalid_request');
  const lang = loginLocale(form.get('lang'));
  const config = getAuthConfig();
  if (!config) return redirectToLogin(lang, 'service_unavailable');
  const client = createAuthClient(context, config);
  if (!client) return redirectToLogin(lang, 'service_unavailable');
  try {
    const { data, error } = await client.auth.signInWithOAuth({ provider: 'google', options: {
      queryParams: { prompt: 'select_account' },
      redirectTo: `${context.url.origin}/api/auth/callback/?lang=${lang}`,
      skipBrowserRedirect: true,
    } });
    if (error || !data.url) return redirectToLogin(lang, 'oauth_failed');
    return new Response(null, { status: 303, headers: { Location: data.url } });
  } catch { return redirectToLogin(lang, 'service_unavailable'); }
};
