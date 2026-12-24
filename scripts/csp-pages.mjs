/**
 * Content-Security-Policy cho bản GitHub Pages (index.html + 404.html).
 * Các tên miền Google chỉ để Google Analytics 4 chạy (src/lib/ga.ts).
 * Pages không đặt được header nên dùng thẻ meta. Không áp dụng cho dev server và bản Vercel.
 */
export const CSP_PAGES = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval' https://*.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com",
  "font-src 'self'",
  "connect-src 'self' blob: data: https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ')

const THE_REFERRER = '<meta name="referrer" content="strict-origin" />'

export function theCsp() {
  return `<meta http-equiv="Content-Security-Policy" content="${CSP_PAGES}" />`
}

/** Chèn thẻ CSP ngay sau thẻ referrer, trước mọi script và ảnh. */
export function chenCsp(html) {
  if (html.includes('http-equiv="Content-Security-Policy"')) {
    throw new Error('[csp-pages] HTML đã có sẵn thẻ CSP')
  }
  if (!html.includes(THE_REFERRER)) {
    throw new Error('[csp-pages] Thiếu thẻ meta referrer trong index.html')
  }
  return html.replace(THE_REFERRER, `${THE_REFERRER}\n    ${theCsp()}`)
}
