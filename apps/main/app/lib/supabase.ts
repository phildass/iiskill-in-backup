import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Browser-side Supabase client (singleton pattern).
 * Import this in client components for auth operations.
 */
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
