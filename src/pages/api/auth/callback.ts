import type { APIRoute } from 'astro';
import { loginLocale } from '../../../lib/auth/policy';
import { authUnavailable, createAuthClient, ownerAccess, redirectToDashboard, redirectToLogin } from '../../../lib/auth/server';

export const GET: APIRoute = async (context) => {
  const lang = loginLocale(context.url.searchParams.get('lang'));
  const code = context.url.searchParams.get('code');
  if (context.url.searchParams.get('error') === 'access_denied') return redirectToLogin(lang, 'oauth_cancelled');
  if (!code || code.length > 4096 || context.url.searchParams.has('error')) return redirectToLogin(lang, 'oauth_failed');
  const client = createAuthClient(context);
  if (!client) return authUnavailable();
  try {
    // The SDK checks the PKCE verifier stored by the same-origin Google POST.
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (error) return redirectToLogin(lang, 'oauth_failed');
    const access = await ownerAccess(client);
    if (access.state !== 'owner') {
      await client.auth.signOut({ scope: 'local' });
      return redirectToLogin(lang, access.state === 'unavailable' ? 'service_unavailable' : 'access_denied');
    }
    return redirectToDashboard(context, lang);
  } catch { return redirectToLogin(lang, 'service_unavailable'); }
};
