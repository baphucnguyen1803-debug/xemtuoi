import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { tieuDeTrang } from '../src/lib/tieu-de'
import puppeteer, { type Browser, type HTTPRequest, type Page } from 'puppeteer-core'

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

/** Mã đo thật, lấy từ script build để test đúng cấu hình đang chạy. */
const GA_ID = /VITE_GA_ID = '(G-[A-Z0-9]+)'/.exec(readFileSync('scripts/build-pages.mjs', 'utf8'))?.[1] ?? ''
/** Các tên miền Google được phép (khớp CSP). */
const LA_GOOGLE = /^https:\/\/([a-z0-9-]+\.)*(googletagmanager\.com|google-analytics\.com|analytics\.google\.com)\//
const LA_GTAG_JS = /^https:\/\/www\.googletagmanager\.com\/gtag\/js\?/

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
  /** Mọi lệnh gtag của từng lần tải trang (dataLayer), đọc trước khi rời trang. */
  const lenhGa: unknown[][] = []
  let loiChuc = ''
  let gtagTaiDuoc = false

  const giaiMa = (t: string) => {
    let truoc = ''
    while (t !== truoc) {
      truoc = t
      try {
        t = decodeURIComponent(t.replace(/\+/g, ' '))
      } catch {
        return t
      }
    }
    return t
  }
  const googleDaGoi = () => goi.filter((q) => LA_GOOGLE.test(q.url))
  /** Từng sự kiện GA đã gửi: tham số trên URL gộp với từng dòng trong thân (GA gộp nhiều sự kiện một lần gửi). */
  const suKienGa = () =>
    googleDaGoi()
      .filter((q) => new URL(q.url).pathname.endsWith('/g/collect'))
      .flatMap((q) =>
        (q.than || '').split(/\r?\n/).map((dong) => {
          const chung = Object.fromEntries(new URL(q.url).searchParams)
          return { ...chung, ...Object.fromEntries(new URLSearchParams(dong)) } as Record<string, string>
        }),
      )
  const cho = (ms: number) => new Promise((ok) => setTimeout(ok, ms))
  const docLenhGa = async () => {
    const ds = await page.evaluate(() =>
      ((window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? [])
        .filter((l) => typeof l.length === 'number')
        .map((l) => JSON.parse(JSON.stringify(Array.from(l))) as unknown[]),
    )
    lenhGa.push(...ds)
    return ds
  }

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
          VITE_GA_ID: GA_ID,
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
    // Nạp gtag.js thật để biết đúng GA gửi gì, nhưng chặn mọi lần gửi số liệu: test không làm sai số liệu của kênh.
    await page.setRequestInterception(true)
    page.on('request', (q: HTTPRequest) => {
      goi.push({ url: q.url(), referer: q.headers().referer ?? '', than: q.postData() ?? '' })
      if (LA_GOOGLE.test(q.url()) && !LA_GTAG_JS.test(q.url())) void q.respond({ status: 204, body: '' })
      else void q.continue()
    })
    page.on('response', (p) => {
      if (LA_GTAG_JS.test(p.url()) && p.ok()) gtagTaiDuoc = true
    })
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
    await page.waitForSelector('[data-muc="xem-tuoi"]')
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-muc="xem-tuoi"]')!.click())
    await toi('nam-sinh')
    await page.type('#nam-sinh', String(NAM_SINH))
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

    // Đổi giới tính trên trang kết quả: không phải lượt xem mới
    await bam('Nữ')
    await page.waitForFunction(() => location.search.includes('gioi=nu'))
    await docLenhGa()

    // Mở thẳng trang có năm sinh trên URL: các file con không được mang theo năm sinh trong referer
    for (const trang of ['ket-qua', 'xem-them', 'anh-tuoi']) {
      await page.goto(`${origin}${GOC}${trang}?nam=${NAM_SINH}&gioi=nam&thang3=1`, {
        waitUntil: 'networkidle0',
        timeout: 60000,
      })
      if (trang !== 'anh-tuoi') await docLenhGa() // trang ảnh tuổi còn đi tiếp, đọc ở cuối
    }
    await page.type('#ten-anh-tuoi', TEN_ANH)
    await bam('Tải ảnh về')

    // Thẻ "Thử tiếp" cuối trang gợi ý mục chưa thử đầu tiên: làm thiệp
    await page.waitForSelector('.ht-tiep')
    await page.evaluate(() => document.querySelector<HTMLElement>('.ht-tiep')!.click())
    await toi('lam-thiep')
    await page.type('#gui', TEN_GUI)
    await page.type('#tu', TEN_TU)
    await bam('Con giáp')
    await page.type('#nam-sinh-nhan', '1960')
    await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
    await bam('Xem thiệp')
    await toi('gui-thiep')
    await page.waitForSelector('.nhu img', { timeout: 20000 })
    loiChuc = await page.evaluate(() => {
      const kho = Object.values({ ...sessionStorage }).find((v) => v.includes('loiChuc'))
      return kho ? (JSON.parse(kho) as { loiChuc: string }).loiChuc : ''
    })
    await bam('Tải ảnh về')
    await bam('Gửi thiệp')
    // Chrome chạy ngầm không cho ghi bộ nhớ tạm; giả lập để không đụng clipboard của máy chạy test
    await page.evaluate(() => {
      Object.defineProperty(navigator.clipboard, 'writeText', { value: async () => {} })
    })
    await bam('Sao chép link mời làm thiệp')
    await page.waitForFunction(() => document.body.textContent!.includes('Đã sao chép'), { timeout: 5000 })
    // Chạm fanpage: chặn mở tab mới, chỉ kiểm sự kiện
    await page.evaluate(() => {
      document.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('a[target="_blank"]')) e.preventDefault()
      })
    })
    await bam('Mở fanpage Facebook')
    await docLenhGa()
    // Rời trang thì GA gửi nốt sự kiện đang gộp và tự gửi user_engagement
    await page.goto(`${origin}${GOC}ket-qua?nam=${NAM_SINH}&gioi=nu&giap=hoi&thang3=1&utm_source=thu`, {
      waitUntil: 'networkidle0',
      timeout: 60000,
    })
    for (let i = 0; i < 40 && !suKienGa().some((s) => s.dl?.includes('utm_source=thu')); i++) await cho(250)
    await cho(500)
    await docLenhGa()
    await page.goto(`${origin}${GOC}cach-tinh`, { waitUntil: 'networkidle0', timeout: 60000 })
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

  it('máy chủ ngoài duy nhất là các tên miền Google Analytics trong CSP', () => {
    const ngoai = goi
      .map((q) => q.url)
      .filter((u) => !u.startsWith(`${origin}/`) && !/^(blob|data):/.test(u) && !LA_GOOGLE.test(u))
    expect(ngoai).toEqual([])
  })

  it('yêu cầu tới Google không chứa tên, lời chúc, nam=, gioi=, giap=', () => {
    expect(googleDaGoi().some((q) => LA_GTAG_JS.test(q.url))).toBe(true)
    expect(loiChuc.length).toBeGreaterThan(10)
    const cam = [TEN_GUI, TEN_TU, TEN_ANH, 'Tuyết', 'Riêng', loiChuc, 'nam=', 'gioi=', 'giap=', 'truocTet=', 'thang3=']
    for (const q of googleDaGoi()) {
      const chu = giaiMa(`${q.url} ${q.referer} ${q.than}`)
      expect(cam.filter((c) => chu.includes(c))).toEqual([])
    }
  })

  it('lệnh gtag: địa chỉ sạch đặt trước js và config, đủ 7 sự kiện, không kèm tham số', () => {
    const thuTu = lenhGa.slice(0, 5).map((l) => l[0])
    expect(thuTu).toEqual(['set', 'set', 'js', 'config', 'event'])
    const chu = JSON.stringify(lenhGa)
    for (const c of ['nam=', 'gioi=', 'giap=', loiChuc, TEN_GUI, TEN_TU, TEN_ANH]) expect(chu).not.toContain(c)
    const suKien = lenhGa.filter((l) => l[0] === 'event')
    expect(suKien.every((l) => l.length === 2)).toBe(true)
    expect(new Set(suKien.map((l) => l[1]))).toEqual(
      new Set([
        'page_view',
        'xem_ket_qua',
        'tai_anh_tuoi',
        'tai_thiep',
        'gui_thiep',
        'sao_chep_link',
        'mo_fanpage',
        'thu_tiep',
      ]),
    )
  })

  it('gtag.js thật: mọi sự kiện gửi đi, kể cả sự kiện tự động, mang địa chỉ đã làm sạch', (ctx) => {
    // Máy không có mạng thì không có gì để kiểm ở đây; hai ca trên vẫn kiểm đủ phần của web.
    if (!gtagTaiDuoc) return ctx.skip()
    const ds = suKienGa()
    if (process.env.XEM_GA) console.log(ds.map((s) => [s.en, s.dl, s.dr, s.dt].join(' | ')).join('\n'))
    const ten = new Set(ds.map((s) => s.en))
    for (const t of [
      'page_view',
      'xem_ket_qua',
      'tai_anh_tuoi',
      'tai_thiep',
      'gui_thiep',
      'sao_chep_link',
      'mo_fanpage',
      'thu_tiep',
      'user_engagement',
    ])
      expect([...ten]).toContain(t)
    for (const s of ds) {
      expect(s.dl.startsWith(`${origin}${GOC}`)).toBe(true)
      // Tiêu đề gửi đi đúng là của trang trong địa chỉ, không phải của trang trước hay sau
      expect(s.dt).toBe(tieuDeTrang(new URL(s.dl).pathname.replace(GOC, '/')))
      for (const u of [s.dl, s.dr].filter(Boolean)) {
        const khoa = [...new URL(u).searchParams.keys()]
        expect(khoa.filter((k) => !['utm_source', 'utm_medium', 'utm_campaign'].includes(k))).toEqual([])
      }
    }
    // GA không tự gửi thêm page_view: mỗi lần mở trang đúng một lượt xem
    const mo = ds.filter((s) => s.en === 'page_view' && s.dl.endsWith('ket-qua?utm_source=thu'))
    expect(mo).toHaveLength(1)
    // Tắt cá nhân hoá quảng cáo có hiệu lực thật
    expect(ds.every((s) => s.npa === '1')).toBe(true)
  })

  it('gtag.js bị chặn (trình chặn quảng cáo): web vẫn chạy, không lỗi', async () => {
    const trang = await browser.newPage()
    const loi: string[] = []
    trang.on('pageerror', (e) => loi.push(String(e)))
    await trang.setRequestInterception(true)
    let daChan = 0
    trang.on('request', (q) => {
      if (LA_GOOGLE.test(q.url())) {
        daChan++
        void q.abort('blockedbyclient')
      } else void q.continue()
    })
    await trang.goto(`${origin}${GOC}`, { waitUntil: 'load', timeout: 60000 })
    await cho(1500)
    expect(daChan).toBeGreaterThan(0)
    await trang.click('a[href$="/nam-sinh"]')
    await trang.waitForSelector('#nam-sinh', { timeout: 20000 })
    expect(await trang.$eval('h1', (e) => e.textContent)).toBe('Nhập năm sinh')
    expect(loi).toEqual([])
    await trang.close()
  }, 90000)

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
      `content="default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://*.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com; font-src 'self'; connect-src 'self' blob: data: https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'"`,
    )
    expect(html.indexOf('Content-Security-Policy')).toBeLessThan(html.indexOf('<script'))
  })
})
