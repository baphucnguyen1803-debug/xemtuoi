import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import puppeteer, { type Browser, type Page } from 'puppeteer-core'

const CHROME =
  [
    process.env.CHROME_PATH ?? '',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find((p) => p && existsSync(p)) ?? null

const KIEU: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.glb': 'model/gltf-binary',
}

const TEN_GUI = 'Bà Tuyết Mật'
const TEN_TU = 'Cháu Kín'
const TEN_ANH = 'Hồng Riêng'
const NAM_SINH = 1995
const GOC = '/xemtuoi/'

type YeuCau = { url: string; referer: string }

/** Chạy trên bản build như GitHub Pages (có CSP), không phải dev server. */
describe.skipIf(!CHROME)('riêng tư: đi hết luồng trên bản build Pages', () => {
  let thuMuc = ''
  let server: Server
  let browser: Browser
  let page: Page
  let origin = ''
  /** Server ghi lại: đúng những gì đã rời trình duyệt. */
  const nhan: YeuCau[] = []
  /** Trình duyệt ghi lại: gồm cả yêu cầu tới máy chủ khác, kể cả khi bị chặn. */
  const goi: Array<YeuCau & { than: string }> = []
  const loiCsp: string[] = []

  beforeAll(async () => {
    thuMuc = mkdtempSync(path.join(tmpdir(), 'xemtuoi-pages-'))
    const r = spawnSync(
      process.execPath,
      ['node_modules/vite/bin/vite.js', 'build', '--outDir', thuMuc, '--emptyOutDir', '--logLevel', 'error'],
      {
        env: {
          ...process.env,
          NODE_ENV: 'production',
          VITE_BASE: GOC,
          VITE_ANALYTICS: 'off',
          VITE_SITE_URL: 'https://baphucnguyen1803-debug.github.io/xemtuoi',
        },
        encoding: 'utf8',
      },
    )
    if (r.status !== 0) throw new Error(`vite build lỗi: ${r.stderr}`)
    const { chenCsp } = await import('../scripts/csp-pages.mjs')
    const trang = path.join(thuMuc, 'index.html')
    writeFileSync(trang, chenCsp(readFileSync(trang, 'utf8')))

    server = createServer((req, res) => {
      nhan.push({ url: req.url ?? '', referer: String(req.headers.referer ?? '') })
      const duong = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)
      const file = path.join(thuMuc, duong.replace(GOC, '/'))
      const co = file.startsWith(thuMuc) && existsSync(file) && statSync(file).isFile()
      // Pages trả 404.html (giống index.html) cho đường dẫn của app
      const gui = co ? file : trang
      res.writeHead(200, { 'Content-Type': KIEU[path.extname(gui)] ?? 'application/octet-stream' })
      res.end(readFileSync(gui))
    })
    await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
    origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

    browser = await puppeteer.launch({
      executablePath: CHROME!,
      headless: true,
      // Máy CI không có GPU: bật WebGL phần mềm để mô hình 3D vẫn dựng thật
      args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    })
    page = await browser.newPage()
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    // Bấm "Tải ảnh về" thật nhưng không ghi file ra máy chạy test
    const cdp = await page.createCDPSession()
    await cdp.send('Page.setDownloadBehavior', { behavior: 'deny' })
    page.on('request', (q) =>
      goi.push({ url: q.url(), referer: q.headers().referer ?? '', than: q.postData() ?? '' }),
    )
    page.on('console', (m) => {
      if (/Content Security Policy/i.test(m.text())) loiCsp.push(m.text())
    })
  }, 120000)

  afterAll(async () => {
    await browser?.close()
    server?.closeAllConnections()
    server?.close()
    if (thuMuc) rmSync(thuMuc, { recursive: true, force: true })
  })

  const bam = async (chu: string) => {
    await page.waitForFunction(
      (c) =>
        [...document.querySelectorAll<HTMLButtonElement>('a, button')].some(
          (e) => e.textContent!.trim() === c && !e.disabled,
        ),
      { timeout: 20000 },
      chu,
    )
    await page.evaluate((c) => {
      ;[...document.querySelectorAll<HTMLElement>('a, button')]
        .find((e) => e.textContent!.trim() === c)!
        .click()
    }, chu)
  }
  const toi = (duong: string) =>
    page.waitForFunction((d) => location.pathname === d, { timeout: 20000 }, `${GOC}${duong}`)

  it('trang đầu → kết quả 3D → xem thêm → ảnh tuổi → làm thiệp → gửi thiệp, không lỗi CSP', async () => {
    await page.goto(`${origin}${GOC}`, { waitUntil: 'networkidle0', timeout: 60000 })
    await bam('Xem tuổi 2027')
    await toi('nam-sinh')
    await page.type('#nam-sinh', String(NAM_SINH))
    await bam('Nam')
    await bam('Xem tuổi')
    await toi('nam-sinh/thang')
    await bam('Tôi sinh từ tháng 3 trở đi')
    await toi('ket-qua')
    // mô hình 3D dựng xong: có canvas và ảnh chờ đã gỡ
    await page.waitForFunction(
      () =>
        !!document.querySelector('[aria-label^="Con giáp"] canvas') &&
        !document.querySelector('[aria-label^="Con giáp"] img'),
      { timeout: 90000 },
    )
    expect(await page.$('[aria-label^="Con giáp"] [role="alert"]')).toBeNull()

    // Mở thẳng trang có năm sinh trên URL: các file con không được mang theo năm sinh trong referer
    for (const trang of ['ket-qua', 'xem-them', 'anh-tuoi']) {
      await page.goto(`${origin}${GOC}${trang}?nam=${NAM_SINH}&gioi=nam&thang3=1`, {
        waitUntil: 'networkidle0',
        timeout: 60000,
      })
    }
    await page.type('#ten-anh-tuoi', TEN_ANH)
    await bam('Tải ảnh về')

    await bam('Làm thiệp Tết')
    await toi('lam-thiep')
    await page.type('#gui', TEN_GUI)
    await page.type('#tu', TEN_TU)
    await bam('Con giáp')
    await page.type('#nam-sinh-nhan', '1960')
    await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
    await bam('Xem thiệp')
    await toi('gui-thiep')
    await page.waitForSelector('.nhu img', { timeout: 20000 })
    await page.waitForNetworkIdle({ timeout: 20000 })
    expect(loiCsp).toEqual([])
  }, 300000)

  it('không yêu cầu nào chứa tên người dùng (URL, referer, nội dung gửi)', () => {
    expect(goi.length).toBeGreaterThan(20)
    expect(nhan.some((q) => q.url.includes('.glb'))).toBe(true)
    // từng phần của tên, dạng thường và dạng mã hoá
    const manh = [TEN_GUI, TEN_TU, TEN_ANH, 'Tuyết', 'Kín', 'Riêng']
    const cam = manh.flatMap((t) => [t, encodeURIComponent(t), encodeURIComponent(t).replace(/%20/g, '+')])
    const lo = [...goi, ...nhan].filter((q) => cam.some((c) => JSON.stringify(q).includes(c)))
    expect(lo).toEqual([])
  })

  it('không gọi máy chủ ngoài', () => {
    const ngoai = goi.map((q) => q.url).filter((u) => !u.startsWith(`${origin}/`) && !/^(blob|data):/.test(u))
    expect(ngoai).toEqual([])
  })

  it('referer không chứa "nam="', () => {
    expect(nhan.some((q) => q.referer !== '')).toBe(true) // có referer để kiểm
    expect([...goi, ...nhan].filter((q) => q.referer.includes('nam=')).map((q) => q.referer)).toEqual([])
  })
})

describe('thẻ bảo vệ riêng tư trong HTML', () => {
  const goc = readFileSync('index.html', 'utf8')

  it('meta referrer nằm ngay sau meta charset', () => {
    expect(goc).toMatch(/<meta charset="UTF-8" \/>\s*<meta name="referrer" content="strict-origin" \/>/)
  })

  it('CSP chỉ chèn ở build-pages: index.html gốc, cấu hình Vite và lệnh build (Vercel) không có', () => {
    expect(goc).not.toContain('Content-Security-Policy')
    expect(readFileSync('vite.config.ts', 'utf8')).not.toMatch(/csp/i)
    expect(JSON.parse(readFileSync('package.json', 'utf8')).scripts.build).not.toMatch(/csp/i)
    expect(readFileSync('scripts/build-pages.mjs', 'utf8')).toContain('chenCsp(')
  })

  it('nội dung CSP đúng bản đã chốt, đứng trước script', async () => {
    const { chenCsp } = await import('../scripts/csp-pages.mjs')
    const html = chenCsp(goc)
    expect(html).toContain(
      `content="default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'"`,
    )
    expect(html.indexOf('Content-Security-Policy')).toBeLessThan(html.indexOf('<script'))
  })
})
