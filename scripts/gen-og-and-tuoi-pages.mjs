/**
 * Tạo favicon, og:image 1200×630 (trang chủ + 12 tuổi), và 12 trang tĩnh /tuoi/<id>/.
 */
import { mkdirSync, writeFileSync, copyFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const RIG_IDS = ['tys', 'suu', 'dan', 'mao', 'thin', 'tyr', 'ngo', 'mui', 'than', 'dau', 'tuat', 'hoi']
const TEN = {
  tys: 'Tý',
  suu: 'Sửu',
  dan: 'Dần',
  mao: 'Mão',
  thin: 'Thìn',
  tyr: 'Tỵ',
  ngo: 'Ngọ',
  mui: 'Mùi',
  than: 'Thân',
  dau: 'Dậu',
  tuat: 'Tuất',
  hoi: 'Hợi',
}

const W = 1200
const H = 630
const NAVY = '#1F3A68'
const CREAM = '#FFF8EE'
const TEAL = '#2EC4B6'
function chuanBase(raw) {
  const value = (raw && String(raw).trim()) || '/'
  if (value === '/') return '/'
  const withLead = value.startsWith('/') ? value : `/${value}`
  return withLead.endsWith('/') ? withLead : `${withLead}/`
}

function siteUrlTuEnv() {
  const raw = (process.env.VITE_SITE_URL || 'https://tuoi.tripleb.blog').trim()
  return raw.replace(/\/$/, '')
}

function tenMienHienThi(site) {
  try {
    const u = new URL(site)
    return `${u.host}${u.pathname.replace(/\/$/, '')}`
  } catch {
    return 'tuoi.tripleb.blog'
  }
}

const BASE = chuanBase(process.env.VITE_BASE)
const SITE = siteUrlTuEnv()
const DOMAIN = tenMienHienThi(SITE)

async function loadConGiap(id) {
  const p = path.join(root, 'public/con-giap', `${id}_nhun_mung.webp`)
  return sharp(p).resize(160, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer()
}

function svgHome(buffersMeta) {
  // buffersMeta unused in svg — composites added separately
  return Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="${CREAM}"/>
  <rect x="0" y="0" width="100%" height="16" fill="${TEAL}"/>
  <text x="60" y="90" font-family="system-ui,sans-serif" font-size="42" font-weight="700" fill="${NAVY}">Xem tuổi 2027 · Làm thiệp Tết</text>
  <text x="60" y="140" font-family="system-ui,sans-serif" font-size="28" fill="${NAVY}">Lều báo Happy · ${DOMAIN}</text>
</svg>`)
}

function svgTuoi(id) {
  const ten = TEN[id]
  return Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="100%" height="100%" fill="${CREAM}"/>
  <rect x="0" y="0" width="100%" height="16" fill="${TEAL}"/>
  <text x="60" y="100" font-family="system-ui,sans-serif" font-size="48" font-weight="700" fill="${NAVY}">Tuổi ${ten} · Xem tuổi 2027</text>
  <text x="60" y="160" font-family="system-ui,sans-serif" font-size="28" fill="${NAVY}">Làm thiệp Tết con giáp · Lều báo Happy</text>
  <text x="60" y="580" font-family="system-ui,sans-serif" font-size="24" fill="${NAVY}">${DOMAIN}/tuoi/${id}/</text>
</svg>`)
}

function htmlTuoi(id) {
  const ten = TEN[id]
  const title = `Tuổi ${ten} · Xem tuổi 2027 · Lều báo Happy`
  const desc = `Xem tuổi ${ten} năm 2027 và làm thiệp Tết con giáp — Lều báo Happy`
  const og = `${SITE}/og/og-${id}.jpg`
  const canonical = `${SITE}/tuoi/${id}/`
  return `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>${title}</title>
    <meta name="description" content="${desc}" />
    <link rel="canonical" href="${canonical}" />
    <link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="${BASE}apple-touch-icon.png" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="vi_VN" />
    <meta property="og:site_name" content="Lều báo Happy" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${og}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${desc}" />
    <meta name="twitter:image" content="${og}" />
    <meta http-equiv="refresh" content="0;url=${BASE}?utm_source=tuoi_${id}&utm_medium=og" />
    <style>
      body{font-family:system-ui,sans-serif;background:#FFF8EE;color:#1F3A68;margin:0;padding:24px;text-align:center}
      a{color:#1F3A68;font-weight:700}
      img{max-width:280px;height:auto}
    </style>
  </head>
  <body>
    <p><img src="${BASE}con-giap/${id}_nhun_mung.webp" width="240" height="240" alt="Tuổi ${ten}" /></p>
    <h1>Tuổi ${ten} · Xem tuổi 2027</h1>
    <p>Đang mở trang xem tuổi… <a href="${BASE}?utm_source=tuoi_${id}&utm_medium=og">Bấm vào đây nếu không tự chuyển</a>.</p>
  </body>
</html>
`
}

async function main() {
  const ogDir = path.join(root, 'public/og')
  mkdirSync(ogDir, { recursive: true })

  // Favicon từ logo
  const logoSvg = path.join(root, 'public/images/logo/logo-leu-bao-happy.svg')
  const faviconSvg = path.join(root, 'public/favicon.svg')
  if (existsSync(logoSvg)) {
    copyFileSync(logoSvg, faviconSvg)
    await sharp(logoSvg).resize(180, 180).png().toFile(path.join(root, 'public/apple-touch-icon.png'))
    await sharp(logoSvg).resize(32, 32).png().toFile(path.join(root, 'public/favicon-32.png'))
  }

  // Home OG
  const tiles = []
  for (let i = 0; i < RIG_IDS.length; i++) {
    const buf = await loadConGiap(RIG_IDS[i])
    const col = i % 6
    const row = Math.floor(i / 6)
    const x = 60 + col * 180
    const y = 200 + row * 180
    tiles.push({ input: buf, left: x, top: y })
  }
  await sharp(svgHome())
    .composite(tiles)
    .jpeg({ quality: 85 })
    .toFile(path.join(ogDir, 'og-home.jpg'))

  for (const id of RIG_IDS) {
    const giap = await sharp(path.join(root, 'public/con-giap', `${id}_nhun_mung.webp`))
      .resize(360, 360, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer()
    await sharp(svgTuoi(id))
      .composite([{ input: giap, left: 720, top: 140 }])
      .jpeg({ quality: 85 })
      .toFile(path.join(ogDir, `og-${id}.jpg`))

    const dir = path.join(root, 'public/tuoi', id)
    mkdirSync(dir, { recursive: true })
    writeFileSync(path.join(dir, 'index.html'), htmlTuoi(id), 'utf8')
  }

  console.log('[gen-og] Đã tạo og-home + 12 og-<id> + 12 /tuoi/<id>/ + favicon')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
