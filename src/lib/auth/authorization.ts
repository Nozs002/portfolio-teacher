import type { SupabaseClient } from '@supabase/supabase-js';

export async function ownerAccess(client: SupabaseClient) {
  try {
    // Verify identity with Auth; an unverified cookie/session never grants access.
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) return { state: 'signed_out' } as const;
    const result = await client.from('owner_accounts').select('auth_user_id').eq('auth_user_id', data.user.id).maybeSingle();
    if (result.error) return { state: 'unavailable' } as const;
    return result.data ? { state: 'owner', user: data.user } as const : { state: 'denied' } as const;
  } catch { return { state: 'unavailable' } as const; }
}
