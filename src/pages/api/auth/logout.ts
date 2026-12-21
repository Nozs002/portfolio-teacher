import type { APIRoute } from 'astro';
import { hasSameOrigin, loginLocale } from '../../../lib/auth/policy';
import { authUnavailable, createAuthClient, readLoginForm, redirectToLogin } from '../../../lib/auth/server';

export const POST: APIRoute = async (context) => {
  if (!hasSameOrigin(context.request)) return new Response(null, { status: 403 });
  const form = await readLoginForm(context.request);
  if (!form) return redirectToLogin('vi', 'invalid_request');
  const lang = loginLocale(form.get('lang'));
  const client = createAuthClient(context);
  if (!client) return authUnavailable();
  try {
    const { error } = await client.auth.signOut({ scope: 'local' });
    return redirectToLogin(lang, error ? 'service_unavailable' : undefined);
  } catch { return redirectToLogin(lang, 'service_unavailable'); }
};
