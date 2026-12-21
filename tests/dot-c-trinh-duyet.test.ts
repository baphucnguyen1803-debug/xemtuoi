import { existsSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createServer, type ViteDevServer } from 'vite'
import puppeteer, { type Browser, type Page } from 'puppeteer-core'

function timChrome(): string | null {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH
  return ['/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) =>
    existsSync(p),
  ) ?? null
}

const CHROME = timChrome()
const doi = (ms: number) => new Promise((r) => setTimeout(r, ms))

describe.skipIf(!CHROME)('đợt C: giọng văn, dáng, mẫu nền (trình duyệt)', () => {
  let server: ViteDevServer
  let browser: Browser
  let page: Page
  let origin = ''

  beforeAll(async () => {
    server = await createServer({
      base: '/',
      server: { port: 5200, strictPort: true, host: '127.0.0.1' },
      logLevel: 'error',
    })
    await server.listen()
    origin = 'http://127.0.0.1:5200'
    browser = await puppeteer.launch({ executablePath: CHROME!, headless: true, args: ['--no-sandbox', '--disable-gpu'] })
    page = await browser.newPage()
  }, 60000)

  afterAll(async () => {
    await browser?.close()
    await server?.close()
  })

  async function vao(w: number, h: number) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.evaluate(() => sessionStorage.clear())
    await page.goto(`${origin}/lam-thiep`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
  }

  async function moTab(ten: string) {
    await page.evaluate((t) => {
      ;[...document.querySelectorAll('.lt-tabs [role="tab"]')].find((b) => b.textContent!.trim() === t)!.dispatchEvent(
        new MouseEvent('click', { bubbles: true }),
      )
    }, ten)
    await doi(300)
  }

  for (const [w, h] of [
    [360, 740],
    [375, 667],
  ]) {
    it(`giọng văn ${w}×${h}: 3 nút ≥ 48px, chữ ≥ 16px, không tràn ngang, bấm được và đổi danh sách`, async () => {
      await vao(w, h)
      await moTab('Lời chúc')
      const k = await page.evaluate(() => {
        const nhom = document.querySelector('[role="group"][aria-label="Giọng văn"]') as HTMLElement
        const nut = [...nhom.querySelectorAll('button')] as HTMLElement[]
        const r = nhom.getBoundingClientRect()
        return {
          ten: nut.map((b) => b.textContent),
          cao: nut.map((b) => Math.round(b.getBoundingClientRect().height)),
          font: nut.map((b) => parseFloat(getComputedStyle(b.querySelector('span')!).fontSize)),
          icon: nut.map((b) => !!b.querySelector('svg')),
          trong: r.left >= 0 && r.right <= window.innerWidth,
          ngang: document.documentElement.scrollWidth <= window.innerWidth,
          tran: nut.map((b) => b.scrollWidth <= b.clientWidth + 1),
        }
      })
      expect(k.ten).toEqual(['Ấm áp', 'Trang trọng', 'Vui vẻ'])
      for (const c of k.cao) expect(c).toBeGreaterThanOrEqual(48)
      for (const f of k.font) expect(f).toBeGreaterThanOrEqual(16)
      expect(k.icon).toEqual([true, true, true])
      expect(k.trong).toBe(true)
      expect(k.ngang).toBe(true)
      expect(k.tran).toEqual([true, true, true])

      const lay = () =>
        page.evaluate(() => [...document.querySelectorAll('#bang-co-san [role="radio"]')].map((b) => b.textContent))
      const truoc = await lay()
      await page.evaluate(() => {
        ;[...document.querySelectorAll('[aria-label="Giọng văn"] button')][1].dispatchEvent(
          new MouseEvent('click', { bubbles: true }),
        )
      })
      await doi(300)
      const sau = await lay()
      expect(sau).not.toEqual(truoc)
    }, 60000)
  }
})
