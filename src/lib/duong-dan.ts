/** Base public của Vite, luôn có dấu / cuối. Mặc định "/". */
export function baseUrl(): string {
  const raw = import.meta.env.BASE_URL || '/'
  return raw.endsWith('/') ? raw : `${raw}/`
}

/** basename React Router: "/" hoặc "/xemtuoi" (không slash cuối). */
export function basenameRouter(): string {
  const base = baseUrl()
  if (base === '/') return '/'
  return base.replace(/\/$/, '')
}

/** Ghép đường dẫn public (ảnh, font, mô hình) với BASE_URL. */
export function assetUrl(duongDan: string): string {
  const sach = duongDan.replace(/^\//, '')
  return `${baseUrl()}${sach}`
}

/** URL đầy đủ khi ghi thẳng vào history (replaceState không qua React Router). */
export function duongDanTrongApp(path: string): string {
  const base = basenameRouter()
  if (base === '/') return path
  if (path.startsWith('/')) return `${base}${path}`
  return `${base}/${path}`
}

const SITE_MAC_DINH = 'https://tuoi.tripleb.blog'

/** Gốc site công khai, không slash cuối. Pages: VITE_SITE_URL. */
export function siteUrl(): string {
  const raw = (import.meta.env.VITE_SITE_URL || SITE_MAC_DINH).trim()
  return raw.replace(/\/$/, '')
}

/** Chữ tên miền trên thiệp: host + path, không giao thức. */
export function tenMienTrenThiep(): string {
  try {
    const u = new URL(siteUrl())
    const path = u.pathname.replace(/\/$/, '')
    return `${u.host}${path}`
  } catch {
    return 'tuoi.tripleb.blog'
  }
}
