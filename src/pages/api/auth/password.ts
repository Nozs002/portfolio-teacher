import type { APIRoute } from 'astro';
import { hasSameOrigin, loginLocale } from '../../../lib/auth/policy';
import { authUnavailable, createAuthClient, ownerAccess, readLoginForm, redirectToDashboard, redirectToLogin } from '../../../lib/auth/server';

export const POST: APIRoute = async (context) => {
  if (!hasSameOrigin(context.request)) return new Response(null, { status: 403 });
  const form = await readLoginForm(context.request);
  if (!form) return redirectToLogin('vi', 'invalid_request');
  const lang = loginLocale(form.get('lang'));
  const email = form.get('email')?.trim() || '';
  const password = form.get('password') || ''; // Never trim a password.
  if (!email || email.length > 254 || !password || password.length > 1024) return redirectToLogin(lang, 'invalid_credentials');
  const client = createAuthClient(context);
  if (!client) return authUnavailable();
  try {
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) return redirectToLogin(lang, 'invalid_credentials');
    const access = await ownerAccess(client);
    if (access.state !== 'owner') {
      await client.auth.signOut({ scope: 'local' });
      return redirectToLogin(lang, access.state === 'unavailable' ? 'service_unavailable' : 'access_denied');
    }
    return redirectToDashboard(context, lang);
  } catch { return redirectToLogin(lang, 'service_unavailable'); }
};
