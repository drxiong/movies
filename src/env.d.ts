/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_TMDB_API_KEY: string
  readonly VITE_APP_BASE_URL?: string
  readonly VITE_BUNDLE_ANALYZE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
