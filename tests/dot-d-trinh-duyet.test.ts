import { existsSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createServer, type ViteDevServer } from 'vite'
import puppeteer, { type Browser, type Page } from 'puppeteer-core'

const CHROME =
  [
    process.env.CHROME_PATH ?? '',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find((p) => p && existsSync(p)) ?? null

const PORT = 5202

describe.skipIf(!CHROME)('Đợt D (trình duyệt): trang kết quả, Cách tính, Xem cả vòng', () => {
  let server: ViteDevServer
  let browser: Browser
  let page: Page
  const origin = `http://127.0.0.1:${PORT}`

  beforeAll(async () => {
    server = await createServer({
      base: '/',
      server: { port: PORT, strictPort: true, host: '127.0.0.1' },
      logLevel: 'error',
    })
    await server.listen()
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

  it('kết quả 390×844: màn đầu có đúng 1 nút nền đậm và tối đa 2 nút viền (Xem tuổi người khác, Làm thiệp Tết); Định nghĩa là icon 48px', async () => {
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/ket-qua?nam=1995&gioi=nam&truocTet=0`, {
      waitUntil: 'networkidle0',
      timeout: 60000,
    })
    const kq = (await page.evaluate(`(() => {
      const vh = window.innerHeight
      const thay = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < vh && r.bottom > 0 }
      const dam = [...document.querySelectorAll('a, button')].filter((e) => e.classList.contains('btn-primary') && thay(e))
      const vien = [...document.querySelectorAll('a, button')].filter((e) => e.classList.contains('btn-secondary') && thay(e))
      const icon = [...document.querySelectorAll('.la-gi-nut')].filter(thay)
      const nho = icon.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)] })
      return { dam: dam.length, vien: vien.length, nho, ngang: document.documentElement.scrollWidth > window.innerWidth }
    })()`)) as { dam: number; vien: number; nho: number[][]; ngang: boolean }
    expect(kq.dam).toBe(1)
    expect(kq.vien).toBeLessThanOrEqual(2) // chủ kênh đồng ý thêm nút Xem tuổi người khác
    expect(kq.nho.length).toBeGreaterThanOrEqual(2)
    for (const [w, h] of kq.nho) {
      expect(w).toBeGreaterThanOrEqual(48)
      expect(h).toBeGreaterThanOrEqual(48)
    }
    expect(kq.ngang).toBe(false)
  }, 90000)

  it('nút "Cách tính" 390×844: nút phụ full rộng, viền teal 1,5px, cao ≥ 44px, cách nút Xem thêm 8px, có mũi tên', async () => {
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/ket-qua?nam=1995&gioi=nam&truocTet=0`, {
      waitUntil: 'networkidle0',
      timeout: 60000,
    })
    const k = (await page.evaluate(`(() => {
      const a = [...document.querySelectorAll('a')]
      const xem = a.find((e) => e.textContent.trim() === 'Xem thêm về tuổi của bạn')
      const ct = a.find((e) => e.textContent.trim() === 'Cách tính')
      const cs = getComputedStyle(ct)
      // Chrome làm tròn viền tính ra theo điểm ảnh thiết bị, nên đọc độ dày khai báo trong CSS
      let khaiBao = ''
      for (const sh of document.styleSheets) for (const r of sh.cssRules) if (r.selectorText === '.nut-cach-tinh') khaiBao = r.style.borderTopWidth || r.style.border
      const rx = xem.getBoundingClientRect(), rc = ct.getBoundingClientRect()
      const mt = ct.querySelector('.nut-cach-tinh-mui-ten').getBoundingClientRect()
      return {
        radius: cs.borderTopLeftRadius === getComputedStyle(xem).borderTopLeftRadius,
        vien: khaiBao, mau: cs.borderTopColor, nen: cs.backgroundColor, chu: cs.color, dam: cs.fontWeight,
        cao: rc.height, rongCt: Math.round(rc.width), rongXem: Math.round(rx.width), khoang: Math.round(rc.top - rx.bottom),
        mui: Math.round(mt.right) >= Math.round(rc.right - 20), svg: ct.querySelectorAll('svg').length,
      }
    })()`)) as Record<string, unknown>
    expect(k.vien).toContain('1.5px')
    expect(k.mau).toBe('rgb(46, 196, 182)')
    expect(k.nen).toBe('rgb(255, 255, 255)')
    expect(k.chu).toBe('rgb(31, 58, 104)')
    expect(Number(k.dam)).toBeGreaterThanOrEqual(700)
    expect(k.radius).toBe(true)
    expect(Number(k.cao)).toBeGreaterThanOrEqual(44)
    expect(k.rongCt).toBe(k.rongXem)
    expect(k.khoang).toBe(8)
    expect(k.mui).toBe(true)
    expect(k.svg).toBe(2)
  }, 90000)

  it('Định nghĩa mở hộp dưới đáy, nút Đóng ≥ 48px, Esc đóng', async () => {
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/ket-qua?nam=1995&gioi=nam&truocTet=0`, {
      waitUntil: 'networkidle0',
      timeout: 60000,
    })
    await page.click('.la-gi-nut')
    await page.waitForSelector('[role="dialog"]')
    const r = (await page.evaluate(`(() => {
      const d = document.querySelector('[role="dialog"]').getBoundingClientRect()
      const b = [...document.querySelectorAll('[role="dialog"] button')].find((x) => x.textContent.trim() === 'Đóng').getBoundingClientRect()
      return { dayTrang: Math.round(window.innerHeight - d.bottom), cao: Math.round(b.height) }
    })()`)) as { dayTrang: number; cao: number }
    expect(r.dayTrang).toBeLessThanOrEqual(1)
    expect(r.cao).toBeGreaterThanOrEqual(48)
    await page.keyboard.press('Escape')
    await new Promise((res) => setTimeout(res, 150))
    expect(await page.$('[role="dialog"]')).toBeNull()
  }, 90000)

  it('Cách tính 390×844: không tràn ngang; sao "Mùng 1 Tết" nằm đúng tỉ lệ ngày và chữ Bạn không đè nhãn ngày', async () => {
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/cach-tinh?nam=1995&gioi=nam&truocTet=1`, {
      waitUntil: 'networkidle0',
      timeout: 60000,
    })
    await page.evaluate(`document.getElementById('am-lich').scrollIntoView()`)
    await new Promise((res) => setTimeout(res, 1200))
    const r = (await page.evaluate(`(() => {
      const dai = document.querySelector('.ct-dai').getBoundingClientRect()
      const co = document.querySelector('.ct-co').getBoundingClientRect()
      const ban = document.querySelector('.ct-ban-nhan').getBoundingClientRect()
      const chu = document.querySelector('.ct-dai-chu').getBoundingClientRect()
      return {
        tiLe: ((co.left + co.width / 2 - dai.left) / dai.width) * 100,
        trong: ban.left >= 0 && ban.right <= window.innerWidth,
        banTrenChu: ban.bottom <= chu.top + 1 || ban.top >= chu.bottom - 1,
        ngang: document.documentElement.scrollWidth > window.innerWidth,
      }
    })()`)) as { tiLe: number; trong: boolean; banTrenChu: boolean; ngang: boolean }
    expect(r.tiLe).toBeGreaterThan(7.5)
    expect(r.tiLe).toBeLessThan(9)
    expect(r.trong).toBe(true)
    expect(r.banTrenChu).toBe(true)
    expect(r.ngang).toBe(false)
  }, 90000)

  it('Xem cả vòng 360 và 390: chip ≥ 48px, tuổi sáng phóng to hơn tuổi mờ, không tràn ngang', async () => {
    for (const w of [360, 390]) {
      await page.setViewport({ width: w, height: 800, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
      await page.goto(`${origin}/xem-them?nam=1995&gioi=nam&truocTet=0`, {
        waitUntil: 'networkidle0',
        timeout: 60000,
      })
      for (let i = 0; i < 2; i++) {
        await page.evaluate(
          `[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Tiếp').click()`,
        )
        await new Promise((res) => setTimeout(res, 150))
      }
      await page.evaluate(
        `[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Xem cả vòng').click()`,
      )
      await new Promise((res) => setTimeout(res, 200))
      await page.evaluate(`document.querySelector('.bd-chip').click()`)
      await new Promise((res) => setTimeout(res, 400))
      const r = (await page.evaluate(`(() => {
        const chips = [...document.querySelectorAll('.bd-chip')].map((c) => Math.round(c.getBoundingClientRect().height))
        const sang = document.querySelector('.bd-muc[data-trang-thai="sang"] .bd-hinh').getBoundingClientRect().width
        const mo = document.querySelector('.bd-muc[data-trang-thai="mo"] .bd-hinh').getBoundingClientRect().width
        const opMo = parseFloat(getComputedStyle(document.querySelector('.bd-muc[data-trang-thai="mo"]')).opacity)
        return { chips, sang, mo, opMo, ngang: document.documentElement.scrollWidth > window.innerWidth }
      })()`)) as { chips: number[]; sang: number; mo: number; opMo: number; ngang: boolean }
      expect(Math.min(...r.chips), String(w)).toBeGreaterThanOrEqual(48)
      expect(r.sang, String(w)).toBeGreaterThan(r.mo * 1.2)
      expect(r.opMo).toBeLessThanOrEqual(0.3)
      expect(r.ngang, String(w)).toBe(false)
    }
  }, 120000)
})
