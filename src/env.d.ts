/// <reference types="astro/client" />
declare namespace App {
  interface Locals {
    supabase?: import('@supabase/supabase-js').SupabaseClient;
    ownerId?: string;
  }
}
declare module 'cloudflare:workers' {
  export const env: { SUPABASE_URL?: string; SUPABASE_PUBLISHABLE_KEY?: string };
}
