/**
 * Chạy sau vite build.
 * Chỉ bắt buộc fanpage là URL https thật. Playlist được phép rỗng.
 * Không file nào trong src/ được có href="#".
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(path.join(root, 'src/config/lien-ket.ts'), 'utf8')

function giaTri(key) {
  const match = source.match(new RegExp(`${key}:\\s*['"]([^'"]*)['"]`))
  return match ? match[1] : null
}

function laHttps(value) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

const fanpage = giaTri('fanpage')
if (!fanpage || !laHttps(fanpage)) {
  console.error('[check-lien-ket] fanpage phải là URL https thật trong src/config/lien-ket.ts.')
  process.exit(1)
}

const playlist = giaTri('playlist12ConGiap')
if (playlist && playlist !== '' && !laHttps(playlist)) {
  console.error('[check-lien-ket] playlist12ConGiap nếu có thì phải là URL https, hoặc để trống.')
  process.exit(1)
}

const hrefTam = []
function quet(dir) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) {
      quet(full)
      continue
    }
    if (!/\.(ts|tsx|js|jsx|css|html)$/.test(name)) continue
    const text = readFileSync(full, 'utf8')
    if (/href\s*=\s*(['"])#\1/.test(text) || /href\s*=\s*\{\s*(['"])#\1\s*\}/.test(text)) {
      hrefTam.push(path.relative(root, full))
    }
  }
}
quet(path.join(root, 'src'))

if (hrefTam.length > 0) {
  console.error(`[check-lien-ket] Còn href="#" trong: ${hrefTam.join(', ')}`)
  process.exit(1)
}

console.log('[check-lien-ket] fanpage là URL https; không có href="#".')
