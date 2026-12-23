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
    it(`giọng văn ${w}×${h}: 3 chip một hàng, ≥ 48px, chữ ≥ 16px, không tràn ngang, bấm được và đổi danh sách`, async () => {
      await vao(w, h)
      await moTab('Lời chúc')
      const k = await page.evaluate(() => {
        const nhom = document.querySelector('[role="group"][aria-label="Giọng văn"]') as HTMLElement
        const nut = [...nhom.querySelectorAll('button')] as HTMLElement[]
        const r = nhom.getBoundingClientRect()
        return {
          ten: nut.map((b) => b.textContent),
          cao: nut.map((b) => Math.round(b.getBoundingClientRect().height)),
          font: nut.map((b) => parseFloat(getComputedStyle(b).fontSize)),
          motHang: new Set(nut.map((b) => Math.round(b.getBoundingClientRect().top))).size === 1,
          trong: r.left >= 0 && r.right <= window.innerWidth,
          ngang: document.documentElement.scrollWidth <= window.innerWidth,
          tran: nut.map((b) => b.scrollWidth <= b.clientWidth + 1),
        }
      })
      expect(k.ten).toEqual(['Ấm áp', 'Trang trọng', 'Vui vẻ'])
      for (const c of k.cao) expect(c).toBeGreaterThanOrEqual(48)
      for (const f of k.font) expect(f).toBeGreaterThanOrEqual(16)
      expect(k.motHang).toBe(true)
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

  // ---------- Dáng con giáp: vẽ đúng ảnh, không đè chữ ----------
  const KIEM_DANG = `async (cases) => {
    const veMod = await import('/src/thiep/veThiep.ts')
    const lay = await import('/src/thiep/thiep-ve-layout.ts')
    const bbox = {}
    async function visible(src) {
      if (bbox[src]) return bbox[src]
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight
      const x = c.getContext('2d'); x.drawImage(img, 0, 0)
      const d = x.getImageData(0, 0, c.width, c.height).data
      let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0
      for (let y = 0; y < c.height; y++) for (let xx = 0; xx < c.width; xx++) {
        if (d[(y * c.width + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y }
      }
      return (bbox[src] = { x0, y0, x1: x1 + 1, y1: y1 + 1, w: c.width, h: c.height })
    }
    const orig = CanvasRenderingContext2D.prototype.drawImage
    let ghi = []
    CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) {
      if (img && img.src && img.src.includes('/con-giap/')) {
        const t = this.getTransform()
        const [dx, dy, dw, dh] = a.length >= 8 ? a.slice(4, 8) : a.slice(0, 4)
        ghi.push({ src: img.src, dx, dy, dw, dh, a: t.a, d: t.d, e: t.e, f: t.f })
      }
      return orig.call(this, img, ...a)
    }
    const kq = []
    for (const c of cases) {
      ghi = []
      const canvas = document.createElement('canvas')
      await veMod.veThiep(canvas, c.input)
      const l = lay.layoutThiepVe({ mau: c.input.mau, gui: c.input.gui, tu: c.input.tu, loiChuc: c.input.loiChuc, ve1: c.input.ve1, ve2: c.input.ve2 })
      const g = ghi[ghi.length - 1]
      let ketQua = { ten: c.ten, ve: g ? g.src.split('/con-giap/')[1] : null, giao: [] }
      if (g) {
        const b = await visible(g.src)
        const sx = g.dw / b.w, sy = g.dh / b.h
        const vr = { x: g.e + (g.dx + b.x0 * sx) * g.a, y: g.f + (g.dy + b.y0 * sy) * g.d, w: (b.x1 - b.x0) * sx * g.a, h: (b.y1 - b.y0) * sy * g.d }
        const vuong = { x: g.e + g.dx * g.a, y: g.f + g.dy * g.d, w: g.dw * g.a, h: g.dh * g.d }
        ketQua.vuong = vuong
        for (const r of l.rects) {
          if (['khung', 'hero', 'dau-buu-dien'].includes(r.id) || r.id.startsWith('trang-tri')) continue
          if (lay.giaoNhau(vr, r, 2)) ketQua.giao.push(r.id + '(ảnh dưới ' + Math.round(vr.y + vr.h) + ' / chữ từ ' + Math.round(r.y) + ' tới ' + Math.round(r.y + r.h) + ')')
        }
        // ảnh vẽ nằm trong khung thiệp
        ketQua.trongKhung = vr.x >= 0 && vr.y >= 0 && vr.x + vr.w <= l.w && vr.y + vr.h <= l.h
      }
      kq.push(ketQua)
    }
    CanvasRenderingContext2D.prototype.drawImage = orig
    return kq
  }`

  it('veThiep vẽ đúng ảnh dáng ở 6 mẫu × 5 dáng, phần nhìn thấy của ảnh không đè chữ', async () => {
    await page.setViewport({ width: 1200, height: 900 })
    await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
    const RIG = ['tys', 'suu', 'dan', 'mao', 'thin', 'tyr', 'ngo', 'mui', 'than', 'dau', 'tuat', 'hoi']
    const MAU = ['troi-xanh-mai-vang', 'cau-doi', 'bao-li-xi', 'kinh-lup', 'giao-thua', 'tem-thu']
    const DANG = ['nhun_mung', 'cui_chao', 'ngang_dau', 'li_xi', 'nhay_cang']
    const cases: Array<{ ten: string; input: Record<string, unknown> }> = []
    for (const rigId of RIG)
      for (const mau of MAU)
        for (const dang of DANG)
          cases.push({
            ten: `${rigId}/${mau}/${dang}`,
            input: {
              mau,
              rigId,
              dang,
              gui: 'Bố mẹ yêu quý',
              tu: 'Phúc',
              loiChuc:
                'Năm mới về, con chỉ mong bố mẹ luôn mạnh khỏe, ăn ngon ngủ yên, sáng nào cũng thức dậy với nụ cười.',
              ve1: 'Xuân về phúc lộc đầy nhà ấm',
              ve2: 'Tết đến an khang khắp chốn vui',
            },
          })
    const kq = (await page.evaluate(
      async (src, cs) => {
        const fn = (0, eval)(src) as (c: typeof cs) => Promise<
          Array<{ ten: string; ve: string | null; giao: string[]; trongKhung?: boolean }>
        >
        return fn(cs)
      },
      KIEM_DANG,
      cases,
    )) as Array<{ ten: string; ve: string | null; giao: string[]; trongKhung?: boolean }>
    expect(kq).toHaveLength(cases.length)
    const sai: string[] = []
    for (const k of kq) {
      const [rigId, , dang] = k.ten.split('/')
      if (k.ve !== `${rigId}_${dang}.webp`) sai.push(`${k.ten}: vẽ ${k.ve}`)
      if (k.giao.length) sai.push(`${k.ten}: đè ${k.giao.join(',')}`)
      if (k.trongKhung === false) sai.push(`${k.ten}: ảnh ra ngoài thiệp`)
    }
    expect(sai).toEqual([])
  }, 280000)

  it('đổi dáng thì ảnh xem trước đổi; ảnh ở trang gửi (cũng là ảnh tải về) đổi; quay lại vẫn giữ dáng', async () => {
    await vao(390, 844)
    const anhXemTruoc = () => page.evaluate(() => (document.querySelector('[data-vung="xem-truoc"] img') as HTMLImageElement).src)
    const doiAnh = async (cu: string) => {
      for (let i = 0; i < 40; i++) {
        await doi(100)
        const m = await anhXemTruoc()
        if (m !== cu) return m
      }
      return cu
    }
    const bamDang = async (ten: string) => {
      await page.evaluate((t) => {
        ;[...document.querySelectorAll('[aria-label="Dáng con giáp"] button')].find((b) => b.textContent === t)!.dispatchEvent(
          new MouseEvent('click', { bubbles: true }),
        )
      }, ten)
    }
    await moTab('Con giáp')
    const k = await page.evaluate(() => {
      const ds = [...document.querySelectorAll('[aria-label="Dáng con giáp"] button')] as HTMLElement[]
      const luoi = document.querySelector('.lt-luoi-dang') as HTMLElement
      return {
        n: ds.length,
        cao: ds.map((b) => Math.round(b.getBoundingClientRect().height)),
        rong: ds.map((b) => Math.round(b.getBoundingClientRect().width)),
        font: ds.map((b) => parseFloat(getComputedStyle(b.querySelector('span:last-child')!).fontSize)),
        anh: ds.map((b) => Math.round(b.querySelector('img')!.getBoundingClientRect().width)),
        hang: new Set(ds.map((b) => Math.round(b.getBoundingClientRect().top))).size,
        trong: luoi.getBoundingClientRect().right <= window.innerWidth && luoi.scrollWidth <= luoi.clientWidth + 1,
        ngang: document.documentElement.scrollWidth <= window.innerWidth,
      }
    })
    expect(k.n).toBe(5)
    for (const c of k.cao) expect(c).toBeGreaterThanOrEqual(48)
    for (const f of k.font) expect(f).toBeGreaterThanOrEqual(16)
    for (const a of k.anh) expect(a).toBeGreaterThanOrEqual(60)
    expect(k.hang).toBe(2) // 390px: 3 + 2
    expect(k.trong).toBe(true)
    expect(k.ngang).toBe(true)

    const a0 = await anhXemTruoc()
    await bamDang('Nhảy cẫng')
    const a1 = await doiAnh(a0)
    expect(a1).not.toBe(a0)
    await bamDang('Cầm lì xì')
    const a2 = await doiAnh(a1)
    expect(a2).not.toBe(a1)
    expect(a2).not.toBe(a0)

    // Trang gửi: ảnh tải về (blob) đổi theo dáng
    await bamDang('Nhảy cẫng')
    await doi(600)
    await page.evaluate(async () => {
      ;[...document.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Xem thiệp')!.click()
      await new Promise((r) => setTimeout(r, 150))
      ;[...document.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Vẫn xem thiệp')?.click()
    })
    await page.waitForSelector('[data-vung="mo-thiep"]', { timeout: 3000 }).catch(() => null)
    await page.waitForFunction(() => !document.querySelector('[data-vung="mo-thiep"]') && !!document.querySelector('.nhu img'), { timeout: 20000 })
    const bam = () =>
      page.evaluate(async () => {
        const src = (document.querySelector('.nhu img') as HTMLImageElement).src
        const buf = await (await fetch(src)).arrayBuffer()
        const h = await crypto.subtle.digest('SHA-256', buf)
        return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('')
      })
    const hNhay = await bam()
    expect(JSON.parse((await page.evaluate(() => sessionStorage.getItem('xemtuoi-thiep-draft'))) as string).dang).toBe('nhay_cang')
    // quay lại: vẫn giữ dáng
    await page.evaluate(() => {
      ;[...document.querySelectorAll('a')].find((a) => a.textContent!.trim() === 'Quay lại')!.click()
    })
    await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
    await moTab('Con giáp')
    expect(
      await page.evaluate(() =>
        [...document.querySelectorAll('[aria-label="Dáng con giáp"] button[aria-pressed="true"]')].map((b) => b.textContent),
      ),
    ).toEqual(['Nhảy cẫng'])
    // đổi sang Cúi chào, xem lại: ảnh tải về khác
    await bamDang('Cúi chào')
    await doi(600)
    await page.evaluate(async () => {
      ;[...document.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Xem thiệp')!.click()
      await new Promise((r) => setTimeout(r, 150))
      ;[...document.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Vẫn xem thiệp')?.click()
    })
    await page.waitForFunction(() => !!document.querySelector('.nhu img'), { timeout: 20000 })
    await doi(300)
    const hCui = await bam()
    expect(hCui).not.toBe(hNhay)
  }, 120000)
})
