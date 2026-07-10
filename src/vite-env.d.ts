/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  /** New-format publishable key (sb_publishable_...), browser-safe. */
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
  readonly VITE_USE_SEED_DATA?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
