/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string
  readonly VITE_BASE?: string
  /** "off" thì không nạp Vercel Analytics (bản GitHub Pages). */
  readonly VITE_ANALYTICS?: string
  /** Mã đo Google Analytics 4 (G-…). Để trống thì không nạp gì. */
  readonly VITE_GA_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
