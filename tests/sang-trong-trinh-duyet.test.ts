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

const DRAFT = (gui: string) => ({
  mau: 'troi-xanh-mai-vang',
  rigId: 'mui',
  gui,
  tu: 'Phúc',
  loiChuc: 'Chúc mẹ năm mới mạnh khoẻ.',
})

describe.skipIf(!CHROME)('sang trọng: hiệu ứng trong trình duyệt', () => {
  let server: ViteDevServer
  let browser: Browser
  let page: Page
  let origin = ''

  beforeAll(async () => {
    server = await createServer({
      base: '/',
      server: { port: 5199, strictPort: true, host: '127.0.0.1' },
      logLevel: 'error',
    })
    await server.listen()
    origin = 'http://127.0.0.1:5199'
    browser = await puppeteer.launch({ executablePath: CHROME!, headless: true, args: ['--no-sandbox', '--disable-gpu'] })
    page = await browser.newPage()
    await page.setViewport({ width: 375, height: 667, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
  }, 60000)

  afterAll(async () => {
    await browser?.close()
    await server?.close()
  })

  const datDraft = (gui: string, co = true) =>
    page.evaluate(
      (d, co) => {
        sessionStorage.setItem('xemtuoi-thiep-draft', JSON.stringify(d))
        if (co) sessionStorage.setItem('xemtuoi-mo-thiep', '1')
        else sessionStorage.removeItem('xemtuoi-mo-thiep')
      },
      DRAFT(gui),
      co,
    )

  // Đo giờ thật: máy đang nặng có thể trễ, nên thử lại với phiên sạch; ngưỡng thời gian giữ nguyên
  const DO_GIO = { retry: 2, timeout: 90000 }

  it('Xem thiệp → lớp mở thiệp chạy ~1,2 giây rồi gỡ; đổi khổ và bấm Xem thiệp lại không chạy lại', DO_GIO, async () => {
    await page.goto(`${origin}/lam-thiep`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.evaluate(() => sessionStorage.clear())
    await page.reload({ waitUntil: 'networkidle0', timeout: 60000 })
    await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
    const t0 = Date.now()
    await page.evaluate(async () => {
      ;[...document.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Xem thiệp')!.click()
      await new Promise((r) => setTimeout(r, 150))
      ;[...document.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Vẫn xem thiệp')?.click()
    })
    await page.waitForSelector('[data-vung="mo-thiep"]', { timeout: 2000 })
    // lớp phủ có đủ: bao lì xì, nắp, thiệp, canvas pháo hoa, chữ hướng dẫn
    const phan = await page.evaluate(() => ({
      nap: !!document.querySelector('.mt-nap'),
      the: !!document.querySelector('.mt-the'),
      phao: !!document.querySelector('canvas.mt-phao'),
      chu: document.querySelector('.mt-bo-qua')!.textContent,
      fixed: getComputedStyle(document.querySelector('.mt-lop')!).position,
    }))
    expect(phan).toEqual({ nap: true, the: true, phao: true, chu: 'Chạm để bỏ qua', fixed: 'fixed' })
    await page.waitForFunction(() => !document.querySelector('[data-vung="mo-thiep"]'), { timeout: 3000 })
    const dt = Date.now() - t0
    expect(dt).toBeGreaterThan(900)
    expect(dt).toBeLessThan(2200)

    await doi(400)
    expect(await page.$('[data-vung="mo-thiep"]')).toBeNull()

    // quay lại làm thiệp rồi Xem thiệp lần nữa với cùng thiệp: không chạy lại
    await page.evaluate(() => {
      ;[...document.querySelectorAll('a')].find((a) => a.textContent!.trim() === 'Quay lại')!.click()
    })
    await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
    await page.evaluate(async () => {
      ;[...document.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Xem thiệp')!.click()
      await new Promise((r) => setTimeout(r, 150))
      ;[...document.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Vẫn xem thiệp')?.click()
    })
    await page.waitForSelector('canvas', { timeout: 5000 })
    await doi(500)
    expect(await page.$('[data-vung="mo-thiep"]')).toBeNull()
  })

  it('chạm để bỏ qua: gỡ ngay', DO_GIO, async () => {
    await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
    await datDraft('Bố yêu')
    await page.goto(`${origin}/gui-thiep`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-vung="mo-thiep"]', { timeout: 15000 })
    await doi(150)
    await page.tap('[data-vung="mo-thiep"]')
    await doi(100)
    expect(await page.$('[data-vung="mo-thiep"]')).toBeNull()
  })

  it('giảm chuyển động: không có lớp mở thiệp, ánh nhũ tắt', async () => {
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
    await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
    await datDraft('Chị Hai')
    await page.goto(`${origin}/gui-thiep`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('main h1', { timeout: 5000 })
    await doi(300)
    expect(await page.$('[data-vung="mo-thiep"]')).toBeNull()
    await page.waitForSelector('.nhu img', { timeout: 20000 })
    const kq = await page.evaluate(() => ({
      nhu: getComputedStyle(document.querySelector('.nhu')!, '::after').display,
      nut: getComputedStyle(document.querySelector('.btn-primary')!).transitionDuration,
    }))
    expect(kq.nhu).toBe('none')
    expect(kq.nut).toBe('0s')
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }])
  }, 60000)

  it('ánh nhũ: lớp CSS phủ đúng khung ảnh xem trước ở trang gửi và trang làm thiệp', async () => {
    await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
    await datDraft('Cô Ba', false)
    await page.goto(`${origin}/gui-thiep`, { waitUntil: 'networkidle0' })
    await page.waitForSelector('.nhu img', { timeout: 20000 })
    const k = await page.evaluate(() => {
      const nhu = document.querySelector('.nhu')!.getBoundingClientRect()
      const img = document.querySelector('.nhu img')!.getBoundingClientRect()
      const st = getComputedStyle(document.querySelector('.nhu')!, '::after')
      return { khop: Math.abs(nhu.width - img.width) < 1 && Math.abs(nhu.height - img.height) < 1, anim: st.animationName, pe: st.pointerEvents, mask: st.maskImage || st.webkitMaskImage }
    })
    expect(k.khop).toBe(true)
    expect(k.anim).toBe('nhu-chay')
    expect(k.pe).toBe('none')
    expect(k.mask).toContain('linear-gradient')
    // trang làm thiệp: khung nhũ trùng với ảnh xem trước
    await page.goto(`${origin}/lam-thiep`, { waitUntil: 'networkidle0' })
    await page.waitForSelector('[data-vung="xem-truoc"] .nhu img', { timeout: 20000 })
    const kt = await page.evaluate(() => {
      const nhu = document.querySelector('.nhu')!.getBoundingClientRect()
      const img = document.querySelector('.nhu img')!.getBoundingClientRect()
      const khung = document.querySelector('[data-vung="xem-truoc"]')!.getBoundingClientRect()
      return { khop: Math.abs(nhu.width - img.width) < 1, trong: nhu.top >= khung.top - 1 && nhu.bottom <= khung.bottom + 1 }
    })
    expect(kt).toEqual({ khop: true, trong: true })
  }, 90000)

  it('trang đầu: dòng đếm ngược trên tiêu đề, chữ vàng trên nền navy, không tràn ngang ở 360 và 375', async () => {
    for (const w of [360, 375]) {
      await page.setViewport({ width: w, height: 667, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
      await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
      const k = await page.evaluate(() => {
        const c = document.querySelector('[data-vung="dem-nguoc"]') as HTMLElement
        const h1 = document.querySelector('h1')!
        const cs = getComputedStyle(c)
        const r = c.getBoundingClientRect()
        return {
          tren: r.bottom <= h1.getBoundingClientRect().top,
          nen: cs.backgroundColor,
          chu: cs.color,
          bo: parseFloat(cs.borderTopLeftRadius) >= 20,
          trongMan: r.left >= 0 && r.right <= window.innerWidth,
          ngang: document.documentElement.scrollWidth <= window.innerWidth,
          text: c.textContent,
        }
      })
      expect(k.tren, `${w}`).toBe(true)
      expect(k.nen).toBe('rgb(31, 58, 104)')
      expect(k.chu).toBe('rgb(245, 163, 50)')
      expect(k.bo).toBe(true)
      expect(k.trongMan).toBe(true)
      expect(k.ngang).toBe(true)
      expect(k.text).toMatch(/Còn \d+ ngày đến Tết Đinh Mùi|Năm mới Đinh Mùi 2027/)
    }
  }, 60000)
})
