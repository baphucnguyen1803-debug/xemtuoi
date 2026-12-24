/**
 * Dựng ảnh thiệp mẫu.
 * - 12 thumbnail webp 360×120 (tỉ lệ 3:1) cho ô chọn mẫu: chỉ lấy DẢI TRÊN của ảnh nền
 *   (phần trang trí), cắt thẳng từ public/nen-thiep, không cần Chrome.
 * - 3 JPEG trang đầu: dựng bằng veThiep trong Chrome.
 * Không có Chrome: giữ 3 JPEG đã có; thiếu ảnh thì báo lỗi.
 */
import { existsSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import puppeteer from 'puppeteer-core'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'public/thiep-mau')

const JPEG_TRANG_DAU = [
  { file: 'bao-li-xi-dan.jpg', mau: 'bao-li-xi', rigId: 'dan' },
  { file: 'troi-xanh-mai-vang-mui.jpg', mau: 'troi-xanh-mai-vang', rigId: 'mui' },
  { file: 'tem-thu-hoi.jpg', mau: 'tem-thu', rigId: 'hoi' },
]

const MAU = [
  'troi-xanh-mai-vang',
  'cau-doi',
  'bao-li-xi',
  'kinh-lup',
  'giao-thua',
  'tem-thu',
  'son-mai',
  'dong-ho',
  'hoi-an',
  'gom-lam',
  'lua-theu',
  'mai-nam-bo',
]

const LOI =
  'Con chúc bố mẹ năm mới mạnh khoẻ, bớt lo toan, dành nhiều thời gian hơn cho những niềm vui của riêng mình.'

function timChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH
  return ['/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) =>
    existsSync(p),
  )
}

function duAnh() {
  return JPEG_TRANG_DAU.every((x) => existsSync(path.join(outDir, x.file)))
}

/** Dải trên của nền 1080×1920: cao 360px = đúng tỉ lệ 3:1, đủ phần trang trí đầu thiệp. */
const DAI_RONG = 1080
const DAI_CAO = 360
const THUMB_RONG = 360
const THUMB_CAO = 120

async function dungThumbDaiTren() {
  const nenDir = path.join(root, 'public/nen-thiep')
  for (const mau of MAU) {
    const nen = path.join(nenDir, `nen-${mau}.webp`)
    if (!existsSync(nen)) throw new Error(`Thiếu ảnh nền ${nen}`)
    // Nền cũ 1024×1536 được phủ kín (cover) lên 1080×1920 giống lúc vẽ thiệp.
    const phuKin = await sharp(nen).resize(DAI_RONG, 1920, { fit: 'cover', position: 'centre' }).png().toBuffer()
    const dai = await sharp(phuKin)
      .extract({ left: 0, top: 0, width: DAI_RONG, height: DAI_CAO })
      .resize(THUMB_RONG, THUMB_CAO)
      .webp({ quality: 80 })
      .toBuffer()
    await sharp(dai).toFile(path.join(outDir, `thumb-${mau}.webp`))
  }
}

mkdirSync(outDir, { recursive: true })
await dungThumbDaiTren()
console.log('[gen-thiep-mau] Đã dựng 12 thumbnail dải trên (360×120).')

const chrome = timChrome()
if (!chrome) {
  if (duAnh()) {
    console.log('[gen-thiep-mau] Không thấy Chrome, giữ 3 JPEG trang đầu đã có.')
    process.exit(0)
  }
  console.error('[gen-thiep-mau] Cần Chrome để dựng 3 JPEG trang đầu, và chưa có ảnh sẵn.')
  process.exit(1)
}

const server = await createServer({
  root,
  base: '/',
  server: { port: 5198, strictPort: true, host: '127.0.0.1' },
  logLevel: 'error',
})
await server.listen()
const addr = server.httpServer?.address()
const port = typeof addr === 'object' && addr ? addr.port : 5198
const origin = `http://127.0.0.1:${port}`

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none'],
})

try {
  const page = await browser.newPage()
  await page.setViewport({ width: 1200, height: 900 })
  await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })

  const ve = `async (payload) => {
    const mod = await import('/src/thiep/veThiep.ts')
    const canvas = document.createElement('canvas')
    await mod.veThiep(canvas, payload)
    return canvas.toDataURL('image/png')
  }`

  async function vePng(payload) {
    const dataUrl = await page.evaluate(
      async (src, input) => {
        const fn = (0, eval)(src)
        return fn(input)
      },
      ve,
      payload,
    )
    return Buffer.from(dataUrl.split(',')[1], 'base64')
  }

  for (const mau of JPEG_TRANG_DAU) {
    const png = await vePng({
      mau: mau.mau,
      rigId: mau.rigId,
      gui: 'Bố mẹ',
      tu: 'Phúc',
      loiChuc: LOI,
      ve1: 'An Khang Thịnh Vượng',
      ve2: 'Vạn Sự Như Ý',
    })
    await sharp(png).jpeg({ quality: 86 }).toFile(path.join(outDir, mau.file))
  }

  console.log('[gen-thiep-mau] Đã dựng 3 JPEG trang đầu.')
} finally {
  await browser.close()
  await server.close()
}
