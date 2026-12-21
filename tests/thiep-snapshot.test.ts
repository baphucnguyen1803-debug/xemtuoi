import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createServer, type ViteDevServer } from 'vite'
import puppeteer, { type Browser, type Page } from 'puppeteer-core'
import sharp from 'sharp'
import { MAU_THIEP_V1, type KhoThiep, type MauThiepId } from '../src/thiep/types'
import type { RigId } from '../src/lib/rig'
import { laNenMoi } from '../src/thiep/mau-nen-moi'

const SNAP_DIR = path.resolve('tests/snapshots/thiep')
const UPDATE = process.env.UPDATE_THIEP_SNAPSHOTS === '1'
const BAT_SNAPSHOT = process.env.THIEP_SNAPSHOT === '1'

function timChrome(): string | null {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH
  const ungVien = [
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ]
  return ungVien.find((p) => existsSync(p)) ?? null
}

const CHROME = timChrome()

const LOI_MAC_DINH =
  'Con chúc bố mẹ năm mới mạnh khỏe, bớt lo toan, dành nhiều thời gian hơn cho những niềm vui của riêng mình.'

const LOI_180 = (() => {
  let s =
    'Con chúc bố mẹ năm mới mạnh khỏe, bớt lo toan, dành nhiều thời gian hơn cho những niềm vui của riêng mình, cả nhà sum họp vui vẻ và năm mới an khang thịnh vượng đủ đầy.'
  while ([...s].length < 180) s += ' Vui.'
  return [...s].slice(0, 180).join('')
})()

const TEN_24 = 'Nguyễn Thị Mai Anh Hương'

let server: ViteDevServer
let browser: Browser
let page: Page
let origin = ''

type VeCase = {
  mau: MauThiepId
  kho: KhoThiep
  rigId: RigId
  gui?: string
  tu?: string
  loiChuc?: string
  ve1?: string
  ve2?: string
}

const VE_ANH = `async (payload) => {
  const mod = await import('/src/thiep/veThiep.ts')
  const canvas = document.createElement('canvas')
  await mod.veThiep(canvas, payload)
  return canvas.toDataURL('image/png')
}`

async function veAnh(input: VeCase): Promise<Buffer> {
  // Không viết import() trong callback: Vitest sẽ biến nó thành helper SSR.
  const dataUrl = (await page.evaluate(
    async (src, payload) => {
      const fn = (0, eval)(src) as (p: typeof payload) => Promise<string>
      return fn(payload)
    },
    VE_ANH,
    input,
  )) as string
  const b64 = dataUrl.split(',')[1]
  return Buffer.from(b64, 'base64')
}

async function soSanh(ten: string, png: Buffer) {
  mkdirSync(SNAP_DIR, { recursive: true })
  const file = path.join(SNAP_DIR, `${ten}.png`)
  if (UPDATE || !existsSync(file)) {
    writeFileSync(file, png)
    if (!UPDATE && !existsSync(file)) throw new Error(`Không ghi được snapshot ${ten}`)
    return
  }
  const [a, b] = await Promise.all([
    sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true }),
    sharp(readFileSync(file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }),
  ])
  expect(a.info.width).toBe(b.info.width)
  expect(a.info.height).toBe(b.info.height)
  expect(a.data.length).toBe(b.data.length)
  let lech = 0
  for (let i = 0; i < a.data.length; i += 4) {
    if (
      Math.abs(a.data[i] - b.data[i]) > 12 ||
      Math.abs(a.data[i + 1] - b.data[i + 1]) > 12 ||
      Math.abs(a.data[i + 2] - b.data[i + 2]) > 12
    ) {
      lech += 1
    }
  }
  const tong = a.info.width * a.info.height
  expect(lech / tong, `${ten} lệch ${lech}/${tong} điểm ảnh`).toBeLessThan(0.015)
}

beforeAll(async () => {
  if (!BAT_SNAPSHOT || !CHROME) return
  server = await createServer({
    root: path.resolve('.'),
    server: { port: 5199, strictPort: true, host: '127.0.0.1' },
    logLevel: 'error',
  })
  await server.listen()
  const addr = server.httpServer?.address()
  const port = typeof addr === 'object' && addr ? addr.port : 5199
  origin = `http://127.0.0.1:${port}`
  browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none'],
  })
  page = await browser.newPage()
  await page.setViewport({ width: 1200, height: 900 })
  await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
}, 90000)

afterAll(async () => {
  await browser?.close()
  await server?.close()
})

describe.skipIf(!BAT_SNAPSHOT || !CHROME)('font thiệp trước khi vẽ', () => {
  it('document.fonts.check đúng cho cả 3 họ font', async () => {
    const ketQua = (await page.evaluate(async (src) => {
      const fn = (0, eval)(src) as () => Promise<{
        sanSang: boolean
        bvp: boolean
        playfair: boolean
        dancing: boolean
        gui: boolean
        bot: boolean
      }>
      return fn()
    }, `async () => {
      const mod = await import('/src/thiep/veThiep.ts')
      await mod.chuanBiFontThiep()
      const mau = mod.CHUOI_FONT_THIEP
      return {
        sanSang: mod.kiemTraFontThiep(),
        bvp: document.fonts.check('500 44px "Be Vietnam Pro"', mau),
        playfair: document.fonts.check('900 140px "Playfair Display"', mau),
        dancing: document.fonts.check('700 112px "Dancing Script"', mau),
        gui: document.fonts.check('700 112px "Dancing Script"', 'Gửi'),
        bot: document.fonts.check('500 44px "Be Vietnam Pro"', 'bớt'),
      }
    }`)) as {
      sanSang: boolean
      bvp: boolean
      playfair: boolean
      dancing: boolean
      gui: boolean
      bot: boolean
    }
    expect(ketQua.sanSang).toBe(true)
    expect(ketQua.bvp).toBe(true)
    expect(ketQua.playfair).toBe(true)
    expect(ketQua.dancing).toBe(true)
    expect(ketQua.gui).toBe(true)
    expect(ketQua.bot).toBe(true)
  })
})

describe.skipIf(!BAT_SNAPSHOT || !CHROME)('snapshot thiệp', () => {
  const rigs: RigId[] = ['mui', 'dau', 'dan']
  const khos: KhoThiep[] = ['story', 'feed']

  it('mẫu cũ × 2 khổ × 3 con giáp; mẫu nền mới × 2 khổ × 1 con giáp (giữ kho ảnh gọn)', async () => {
    for (const mau of MAU_THIEP_V1) {
      for (const kho of khos) {
        for (const rigId of laNenMoi(mau.id) ? rigs.slice(0, 1) : rigs) {
          const png = await veAnh({
            mau: mau.id,
            kho,
            rigId,
            gui: 'Mẹ yêu',
            tu: 'Phúc',
            loiChuc: LOI_MAC_DINH,
            ve1: 'An Khang Thịnh Vượng',
            ve2: 'Vạn Sự Như Ý',
          })
          await soSanh(`${mau.id}-${kho}-${rigId}`, png)
        }
      }
    }
  }, 180000)

  it('lời chúc 180 ký tự và tên người nhận 24 ký tự', async () => {
    expect([...LOI_180]).toHaveLength(180)
    expect([...TEN_24]).toHaveLength(24)
    const pngLoi = await veAnh({
      mau: 'bao-li-xi',
      kho: 'story',
      rigId: 'mui',
      gui: 'Mẹ yêu',
      tu: 'Phúc',
      loiChuc: LOI_180,
    })
    await soSanh('bao-li-xi-story-loi-180', pngLoi)
    const pngTen = await veAnh({
      mau: 'troi-xanh-mai-vang',
      kho: 'story',
      rigId: 'dan',
      gui: TEN_24,
      tu: 'Phúc',
      loiChuc: LOI_MAC_DINH,
    })
    await soSanh('troi-xanh-story-ten-24', pngTen)
  }, 60000)
})
