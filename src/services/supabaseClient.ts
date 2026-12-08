import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!rawSupabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. Copy .env.example to .env and fill in your Supabase project values.'
  );
}

// Guards against pasting the "Project URL" with an API path already attached (e.g. from a
// REST API usage example instead of the plain URL field) — createClient wants the bare origin
// and appends /rest/v1, /auth/v1, etc. itself.
const supabaseUrl = rawSupabaseUrl.replace(/\/(rest|auth|storage)\/v1\/?$/, '').replace(/\/+$/, '');

// v1 has no user accounts (project brief section 3), so there's no session to persist —
// this skips the localStorage/AsyncStorage setup Expo's default Supabase guide uses for apps
// with login flows.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});
