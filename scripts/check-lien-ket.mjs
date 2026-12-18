/**
 * Chạy sau vite build. Nếu còn link "#" trong lien-ket thì thoát mã ≠ 0
 * để không đưa bản có link tạm lên mạng.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(path.join(root, 'src/config/lien-ket.ts'), 'utf8')

const missing = []
for (const key of ['fanpage', 'baoSaiMessenger', 'playlist12ConGiap']) {
  const match = source.match(new RegExp(`${key}:\\s*['"]([^'"]+)['"]`))
  if (!match || match[1] === '#' || match[1].trim() === '') {
    missing.push(key)
  }
}

if (missing.length > 0) {
  console.error(
    `[check-lien-ket] Còn link tạm "#": ${missing.join(', ')}. Điền URL thật trong src/config/lien-ket.ts trước khi lên mạng.`,
  )
  process.exit(1)
}

console.log('[check-lien-ket] Mọi link kênh đã có URL thật.')
