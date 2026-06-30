import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './types';

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  console.warn(
    '[Supabase] Missing env vars:',
    !url ? 'VITE_SUPABASE_URL' : '',
    !key ? 'VITE_SUPABASE_ANON_KEY' : ''
  );
}

// Single Supabase client instance — created once, used everywhere.
// No proxy, no lazy init — ensures onAuthStateChange catches INITIAL_SESSION.
export const supabase: SupabaseClient<Database> = createClient<Database>(
  url || 'https://placeholder.supabase.co',
  key || 'placeholder-key',
  {
    auth: {
      storage: localStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true, // Picks up OAuth tokens from URL hash after redirect
      flowType: 'implicit', // Required for SPA OAuth redirects
    },
  }
);
