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

describe.skipIf(!CHROME)('bảng chọn trang đầu nằm trong màn hình đầu', () => {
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
    { w: 390, h: 844, o: 6 },
    { w: 375, h: 667, o: 4 },
  ]) {
    it(`${man.w}×${man.h}: khách mới thấy ${man.o} mục mà chưa cần cuộn`, async () => {
      await page.setViewport({ width: man.w, height: man.h, deviceScaleFactor: 1 })
      await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
      // Tính là thấy khi hình và tên mục nằm trọn trong màn hình
      const thay = await page.evaluate(
        () =>
          [...document.querySelectorAll('[data-muc] strong')].filter((e) => e.getBoundingClientRect().bottom <= window.innerHeight)
            .length,
      )
      expect(await page.evaluate(() => document.querySelectorAll('[data-muc]').length)).toBe(6)
      expect(thay).toBeGreaterThanOrEqual(man.o)
    }, 30000)
  }
})
