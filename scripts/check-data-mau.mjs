/**
 * Chạy sau vite build. Nếu data/tuoi-2027.json còn mau=true thì thoát ≠ 0.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const data = JSON.parse(readFileSync(path.join(root, 'data/tuoi-2027.json'), 'utf8'))

if (data.mau === true) {
  console.error(
    '[check-data-mau] data/tuoi-2027.json còn mau=true (dữ liệu MẪU). Không lên mạng.',
  )
  process.exit(1)
}

if (typeof data.mau !== 'boolean') {
  console.error('[check-data-mau] Thiếu trường mau (boolean) trong tuoi-2027.json.')
  process.exit(1)
}

console.log('[check-data-mau] mau=false — dữ liệu thật.')
