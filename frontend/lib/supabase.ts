import { createClient } from '@supabase/supabase-js';
import { type Session } from '@supabase/supabase-js';

// createClient throws on empty URL/key. Match backend README placeholders for local dev.
const DEV_PLACEHOLDER_URL = 'https://your-project.supabase.co';
const DEV_PLACEHOLDER_ANON = 'your-anon-key';

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

const isProd = process.env.NODE_ENV === 'production';
const resolvedUrl =
  supabaseUrl || (!isProd ? DEV_PLACEHOLDER_URL : '');
const resolvedKey =
  supabaseAnonKey || (!isProd ? DEV_PLACEHOLDER_ANON : '');

if (!resolvedUrl || !resolvedKey) {
  throw new Error(
    'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Add them to frontend/.env.local (same values as SUPABASE_URL and SUPABASE_ANON_KEY in backend/.env).'
  );
}

if (
  (!supabaseUrl || !supabaseAnonKey) &&
  process.env.NODE_ENV !== 'production'
) {
  console.warn(
    '[WhatsApp-Bot] NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY not set; using dev placeholders. Copy real values from backend/.env into frontend/.env.local.'
  );
}

// Create a single supabase client for the entire app
export const supabase = createClient(resolvedUrl, resolvedKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  }
});

// Types for user data
export type UserData = {
  id: string;
  email: string;
  name?: string;
  role?: string;
  avatar_url?: string;
};

// Get user session
export async function getSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    console.error('Error getting session:', error);
    return null;
  }
  return data.session;
}

// Get current user
export async function getCurrentUser(): Promise<UserData | null> {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  return {
    id: user.id,
    email: user.email || '',
    name: user.user_metadata?.name || user.email?.split('@')[0] || '',
    role: user.user_metadata?.role || 'user',
    avatar_url: user.user_metadata?.avatar_url,
  };
}
