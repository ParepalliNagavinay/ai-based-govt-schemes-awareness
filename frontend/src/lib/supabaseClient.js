import {createClient} from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

function validateConfig() {
  if (!rawUrl || !publishableKey) {
    return 'Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in frontend/.env.local, then restart Vite.';
  }
  try {
    const parsed = new URL(rawUrl);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
    if ((parsed.protocol !== 'https:' && !(local && parsed.protocol === 'http:')) ||
        parsed.username || parsed.password || parsed.search || parsed.hash ||
        (parsed.pathname !== '/' && parsed.pathname !== '') ||
        ['supabase.com', 'www.supabase.com', 'app.supabase.com'].includes(parsed.hostname)) {
      throw new Error('Invalid project URL');
    }
    if (publishableKey.startsWith('sb_secret_')) {
      return 'Use the publishable key in frontend/.env.local. Never use a secret key in the frontend.';
    }
    return null;
  } catch {
    return 'Invalid Supabase Project URL. Set VITE_SUPABASE_URL to the project base URL, such as https://your-project-ref.supabase.co, with no dashboard or /rest/v1 path. Restart Vite after editing.';
  }
}

export const supabaseConfigError = validateConfig();
export const supabaseConfigured = !supabaseConfigError;

export const supabase = supabaseConfigured
  ? createClient(new URL(rawUrl).origin, publishableKey, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: window.localStorage
      }
    })
  : null;

export async function getAccessToken() {
  if (!supabase) return null;
  const {data} = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
