import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const forceSeed = import.meta.env.VITE_USE_SEED_DATA === 'true'

/**
 * True when no real backend is configured (or seed mode is forced). In this
 * mode the data layer serves local seed fixtures so the UI can be previewed
 * without a Supabase project. Auth/editing features are disabled.
 */
export const isSeedMode: boolean = forceSeed || !url || !anonKey

/**
 * The Supabase client, or null in seed mode. Callers in the data layer guard on
 * `isSeedMode` before touching this, so it is safe to keep null when unconfigured.
 */
export const supabase: SupabaseClient | null = isSeedMode
  ? null
  : createClient(url as string, anonKey as string, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
