/**
 * Sau build:pages, mọi file local trong dist/index.html phải có tiền tố /xemtuoi/.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { theCsp } from './csp-pages.mjs'
import { TRANG_CHIA_SE } from './gen-trang-chia-se.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const html = readFileSync(path.join(root, 'dist/index.html'), 'utf8')
const PREFIX = '/xemtuoi/'
const SITE = 'https://baphucnguyen1803-debug.github.io/xemtuoi'

const fileUrls = []
for (const m of html.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)) {
  fileUrls.push(m[1])
}
for (const m of html.matchAll(/\b(?:property|name)=["'](?:og:image|twitter:image|og:url)["']\s+content=["']([^"']+)["']/g)) {
  fileUrls.push(m[1])
}
// content đứng trước property
for (const m of html.matchAll(/\bcontent=["']([^"']+)["']\s+(?:property|name)=["'](?:og:image|twitter:image|og:url)["']/g)) {
  fileUrls.push(m[1])
}

const thieu = []
for (const url of fileUrls) {
  if (url.startsWith('https://') || url.startsWith('http://')) {
    if (!url.startsWith(SITE)) thieu.push(url)
    continue
  }
  if (!url.startsWith(PREFIX)) thieu.push(url)
}

if (fileUrls.length === 0) {
  console.error('[check-pages-base] Không thấy file nào trong dist/index.html')
  process.exit(1)
}

if (thieu.length > 0) {
  console.error('[check-pages-base] URL chưa có tiền tố /xemtuoi/:')
  for (const u of thieu) console.error(' -', u)
  process.exit(1)
}

if (!html.includes('/xemtuoi/assets/')) {
  console.error('[check-pages-base] dist/index.html không trỏ asset dưới /xemtuoi/assets/')
  process.exit(1)
}

for (const ten of ['index.html', '404.html', 'sticker/index.html', ...TRANG_CHIA_SE.map((t) => `${t}.html`)]) {
  const trang = readFileSync(path.join(root, 'dist', ten), 'utf8')
  const viTriCsp = trang.indexOf(theCsp())
  if (viTriCsp < 0 || viTriCsp > trang.indexOf('<script')) {
    console.error(`[check-pages-base] dist/${ten} thiếu thẻ CSP, hoặc CSP nằm sau script`)
    process.exit(1)
  }
  if (!trang.includes('<meta name="referrer" content="strict-origin" />')) {
    console.error(`[check-pages-base] dist/${ten} thiếu meta referrer`)
    process.exit(1)
  }
}

console.log('[check-pages-base] Mọi file trong dist/index.html có tiền tố /xemtuoi/.')
console.log('[check-pages-base]', fileUrls.join(' | '))
