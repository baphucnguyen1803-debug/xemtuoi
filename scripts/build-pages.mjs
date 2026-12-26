/**
 * Build bản thử GitHub Pages tại /xemtuoi/.
 * Không chạy check-lien-ket; bản Pages vẫn dùng cùng cấu hình link kênh.
 */
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chenCsp } from './csp-pages.mjs'
import { taoTrangChiaSe } from './gen-trang-chia-se.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

process.env.VITE_BASE = '/xemtuoi/'
// Pages không có /_vercel/insights/script.js: không nạp Vercel Analytics (xem TODO-THAY.md).
process.env.VITE_ANALYTICS = 'off'
// Google Analytics 4: mã đo công khai (src/lib/ga.ts).
process.env.VITE_GA_ID = 'G-1M0QQEJKTK'
process.env.VITE_SITE_URL = 'https://baphucnguyen1803-debug.github.io/xemtuoi'

function run(cmd, args) {
  const r = spawnSync(cmd, args, {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
    shell: false,
  })
  if (r.status !== 0) {
    process.exit(r.status ?? 1)
  }
}

run('npm', ['run', 'gen:og'])
run('node', ['scripts/check-thiep-mau.mjs'])
run('npx', ['tsc', '-p', 'tsconfig.app.json', '--noEmit'])
run('npx', ['vite', 'build'])
run('node', ['scripts/check-data-mau.mjs'])

const dist = path.join(root, 'dist')
if (!existsSync(path.join(dist, 'index.html'))) {
  console.error('[build:pages] Thiếu dist/index.html')
  process.exit(1)
}
const trangChinh = path.join(dist, 'index.html')
writeFileSync(trangChinh, chenCsp(readFileSync(trangChinh, 'utf8')))
copyFileSync(path.join(dist, 'index.html'), path.join(dist, '404.html'))
writeFileSync(path.join(dist, '.nojekyll'), '')
await taoTrangChiaSe(root, process.env.VITE_SITE_URL)

run('node', ['scripts/check-pages-base.mjs'])
console.log('[build:pages] Xong — dist sẵn sàng cho GitHub Pages /xemtuoi/')
