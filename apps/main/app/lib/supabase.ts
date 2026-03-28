import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

if (typeof window !== 'undefined') {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error(
      '[supabase] NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY is not set. ' +
        'Auth features will be unavailable. ' +
        'Ensure these are set in .env.production.local on the server.',
    );
  }
}

/**
 * Browser-side Supabase client (singleton pattern).
 * Import this in client components for auth operations.
 */
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
