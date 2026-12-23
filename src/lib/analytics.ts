/**
 * Đo lượt xem bằng Vercel Web Analytics chỉ chạy trên bản Vercel. Bản GitHub Pages (build-pages.mjs)
 * đặt VITE_ANALYTICS=off vì /_vercel/insights/script.js không có trên Pages (404).
 */
export function coDoLuotXem(): boolean {
  return import.meta.env.VITE_ANALYTICS !== 'off'
}

/**
 * beforeSend cho Vercel Web Analytics: bỏ query string
 * (không gửi năm sinh / tham số URL).
 */
export function stripQueryBeforeSend<T extends { url?: string; type?: string }>(
  event: T,
): T | null {
  if (!event.url) return event
  try {
    const base =
      typeof window !== 'undefined' ? window.location.origin : 'https://tuoi.tripleb.blog'
    const u = new URL(event.url, base)
    u.search = ''
    return { ...event, url: `${u.pathname}${u.hash}` }
  } catch {
    return event
  }
}
