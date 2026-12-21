/** Build chỉ kiểm tra đủ 15 ảnh thiệp mẫu đã commit. Thiếu thì dừng. */
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dir = path.join(root, 'public/thiep-mau')
const can = [
  'bao-li-xi-dan.jpg',
  'troi-xanh-mai-vang-mui.jpg',
  'tem-thu-hoi.jpg',
  'thumb-troi-xanh-mai-vang.webp',
  'thumb-cau-doi.webp',
  'thumb-bao-li-xi.webp',
  'thumb-kinh-lup.webp',
  'thumb-giao-thua.webp',
  'thumb-tem-thu.webp',
  'thumb-son-mai.webp',
  'thumb-dong-ho.webp',
  'thumb-hoi-an.webp',
  'thumb-gom-lam.webp',
  'thumb-lua-theu.webp',
  'thumb-mai-nam-bo.webp',
]

const thieu = can.filter((file) => !existsSync(path.join(dir, file)))
if (thieu.length > 0) {
  console.error(`[check-thiep-mau] Thiếu ảnh trong public/thiep-mau: ${thieu.join(', ')}. Chạy npm run gen:thiep-mau.`)
  process.exit(1)
}

console.log('[check-thiep-mau] Đủ 15 ảnh thiệp mẫu.')
