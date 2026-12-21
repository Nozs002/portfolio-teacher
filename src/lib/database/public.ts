import { createClient } from '@supabase/supabase-js';
import { getAuthConfig } from '../auth/server';

export function publicDatabase() {
  const config = getAuthConfig();
  return config ? createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(8000) }) },
  }) : null;
}
