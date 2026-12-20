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

describe.skipIf(!CHROME)('nút trang đầu nằm trong màn hình đầu', () => {
  let server: ViteDevServer
  let browser: Browser
  let page: Page
  let origin = ''

  beforeAll(async () => {
    server = await createServer({
      base: '/',
      server: { port: 5193, strictPort: true, host: '127.0.0.1' },
      logLevel: 'error',
    })
    await server.listen()
    const addr = server.httpServer?.address()
    const port = typeof addr === 'object' && addr ? addr.port : 5193
    origin = `http://127.0.0.1:${port}`
    browser = await puppeteer.launch({
      executablePath: CHROME!,
      headless: true,
      args: ['--no-sandbox', '--disable-gpu'],
    })
    page = await browser.newPage()
  }, 60000)

  afterAll(async () => {
    await browser?.close()
    await server?.close()
  })

  for (const man of [
    { w: 390, h: 844 },
    { w: 375, h: 667 },
  ]) {
    it(`Làm thiệp ngay thấy hết ở ${man.w}×${man.h}`, async () => {
      await page.setViewport({ width: man.w, height: man.h, deviceScaleFactor: 1 })
      await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
      const day = await page.evaluate(() => {
        const nut = [...document.querySelectorAll('a')].find((a) => a.textContent?.trim() === 'Làm thiệp ngay')
        const xem = [...document.querySelectorAll('a')].find((a) => a.textContent?.trim() === 'Xem tuổi 2027')
        return {
          lam: nut?.getBoundingClientRect().bottom ?? Infinity,
          xem: xem?.getBoundingClientRect().bottom ?? Infinity,
          cao: window.innerHeight,
        }
      })
      expect(day.lam).toBeLessThanOrEqual(day.cao)
      expect(day.xem).toBeLessThanOrEqual(day.cao)
    }, 30000)
  }
})
