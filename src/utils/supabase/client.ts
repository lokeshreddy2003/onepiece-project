import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  // During static prerendering (build time) the public env vars may not be
  // inlined yet. Fall back to harmless placeholders so client construction
  // doesn't throw and abort the build. In the browser the real NEXT_PUBLIC_*
  // values are always inlined into the bundle.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://placeholder.supabase.co';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? 'placeholder-anon-key';

  return createBrowserClient(url, anonKey);
}
