import { existsSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createServer, type ViteDevServer } from 'vite'
import puppeteer, { type Browser, type Page } from 'puppeteer-core'

function timChrome(): string | null {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH
  return (
    ['/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) =>
      existsSync(p),
    ) ?? null
  )
}

const CHROME = timChrome()
const PORT = 5204
const doi = (ms: number) => new Promise((r) => setTimeout(r, ms))

describe.skipIf(!CHROME)('Đợt E, phần 4 (trình duyệt): dễ dùng hơn', () => {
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

  it('/nam-sinh/thang 360 và 390: mọi lựa chọn cùng kiểu nút viền, Tôi không nhớ là link nhỏ ở cuối', async () => {
    for (const w of [360, 390]) {
      await page.setViewport({ width: w, height: 800, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
      await page.goto(`${origin}/nam-sinh/thang?nam=1995&gioi=nam`, {
        waitUntil: 'networkidle0',
        timeout: 60000,
      })
      const k = (await page.evaluate(`(() => {
        const nut = [...document.querySelectorAll('main button')]
        const chu = (b) => b.textContent.trim()
        const lua = nut.filter((b) => chu(b) !== 'Tôi không nhớ')
        const nho = nut.find((b) => chu(b) === 'Tôi không nhớ')
        const kieu = (b) => { const c = getComputedStyle(b); return [c.backgroundColor, c.borderTopColor, c.borderTopWidth, c.color].join('|') }
        const cuoi = nut[nut.length - 1]
        return {
          lua: lua.map(chu),
          cung: new Set(lua.map(kieu)).size === 1,
          cao: lua.map((b) => Math.round(b.getBoundingClientRect().height)),
          rong: lua.map((b) => Math.round(b.getBoundingClientRect().width)),
          nhoLaCuoi: cuoi === nho,
          nhoKieu: nho ? getComputedStyle(nho).backgroundColor : '',
          nhoCao: nho ? Math.round(nho.getBoundingClientRect().height) : 0,
          nhoCo: nho ? parseFloat(getComputedStyle(nho).fontSize) : 0,
          daHinhNen: lua.some((b) => b.classList.contains('btn-primary')),
          ngang: document.documentElement.scrollWidth > window.innerWidth,
        }
      })()`)) as {
        lua: string[]
        cung: boolean
        cao: number[]
        rong: number[]
        nhoLaCuoi: boolean
        nhoKieu: string
        nhoCao: number
        nhoCo: number
        daHinhNen: boolean
        ngang: boolean
      }
      expect(k.lua, String(w)).toEqual([
        'Tôi sinh từ tháng 3 trở đi',
        'Sinh trước Tết',
        'Sinh từ mùng 1 Tết trở đi',
      ])
      expect(k.cung, String(w)).toBe(true)
      expect(k.daHinhNen).toBe(false)
      for (const c of k.cao) expect(c).toBeGreaterThanOrEqual(48)
      expect(new Set(k.rong).size).toBe(1)
      expect(k.nhoLaCuoi).toBe(true)
      expect(k.nhoKieu).toBe('rgba(0, 0, 0, 0)')
      expect(k.nhoCao).toBeGreaterThanOrEqual(48)
      expect(k.nhoCo).toBeGreaterThanOrEqual(16)
      expect(k.ngang).toBe(false)
    }
  }, 60000)

  for (const [w, h] of [
    [360, 740],
    [375, 667],
    [390, 844],
  ] as const) {
    it(`làm thiệp ${w}×${h}: Gửi / Từ ngay dưới ảnh xem trước, nhìn thấy được, ô ≥ 48px, không tràn ngang`, async () => {
      await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
      await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
      await page.evaluate(() => sessionStorage.clear())
      await page.goto(`${origin}/lam-thiep`, { waitUntil: 'networkidle0', timeout: 60000 })
      await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
      const k = (await page.evaluate(`(() => {
        const r = (s) => document.querySelector(s).getBoundingClientRect()
        const xt = r('[data-vung="xem-truoc"]'), hang = r('[data-vung="ten-nguoi"]'), tabs = r('.lt-tabs'), gui = r('#gui'), tu = r('#tu')
        const bar = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Xem thiệp').parentElement.getBoundingClientRect()
        const nhanGui = r('label[for="gui"]')
        return {
          duoiAnh: hang.top - xt.bottom,
          truocTab: tabs.top - hang.bottom,
          caoO: [Math.round(gui.height), Math.round(tu.height)],
          cungHang: Math.round(gui.top) === Math.round(tu.top),
          trongMan: gui.left >= 0 && tu.right <= window.innerWidth,
          khongDe: gui.right <= tu.left,
          nhanTrenO: nhanGui.bottom <= gui.top + 1,
          dinhBottom: tabs.bottom,
          barTop: bar.top,
          vh: window.innerHeight,
          ngang: document.documentElement.scrollWidth > window.innerWidth,
          cuonDuoc: document.documentElement.scrollHeight,
          tab: [...document.querySelectorAll('.lt-tabs [role="tab"]')].map((t) => t.textContent.trim()),
        }
      })()`)) as Record<string, any>
      expect(k.duoiAnh).toBeGreaterThanOrEqual(0)
      expect(k.duoiAnh).toBeLessThanOrEqual(16)
      expect(k.truocTab).toBeGreaterThanOrEqual(0)
      for (const c of k.caoO) expect(c).toBeGreaterThanOrEqual(48)
      expect(k.cungHang && k.trongMan && k.khongDe && k.nhanTrenO).toBe(true)
      expect(k.ngang).toBe(false)
      expect(k.tab).toEqual(['Mẫu', 'Con giáp', 'Màu', 'Lời chúc'])
      // vùng dính trên + thanh dưới còn chừa ít nhất 25% màn hình cho lựa chọn
      expect(k.barTop - k.dinhBottom).toBeGreaterThanOrEqual(k.vh * 0.25)
    }, 60000)
  }

  it('làm thiệp 375×667: Xem thiệp khi Gửi trống → nhắc, focus ô Gửi; Vẫn xem thiệp mở trang gửi', async () => {
    await page.setViewport({ width: 375, height: 667, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.evaluate(() => sessionStorage.clear())
    await page.goto(`${origin}/lam-thiep`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
    await page.evaluate(() => {
      ;[...document.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Xem thiệp')!.click()
    })
    await doi(300)
    const k = (await page.evaluate(`(() => {
      const nhac = document.querySelector('.lt-nhac')
      const vh = window.innerHeight
      const r = nhac.getBoundingClientRect()
      const bar = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Xem thiệp').parentElement.getBoundingClientRect()
      const v = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Vẫn xem thiệp')
      const vr = v.getBoundingClientRect()
      return {
        focus: document.activeElement && document.activeElement.id,
        url: location.pathname,
        nhacThay: r.top >= 0 && r.bottom <= bar.top + 1,
        vanCao: Math.round(vr.height),
        vanThay: vr.top >= 0 && vr.bottom <= bar.top + 1,
        ngang: document.documentElement.scrollWidth > window.innerWidth,
      }
    })()`)) as {
      focus: string
      url: string
      nhacThay: boolean
      vanCao: number
      vanThay: boolean
      ngang: boolean
    }
    expect(k.focus).toBe('gui')
    expect(k.url).toBe('/lam-thiep')
    expect(k.nhacThay && k.vanThay).toBe(true)
    expect(k.vanCao).toBeGreaterThanOrEqual(48)
    expect(k.ngang).toBe(false)
    await page.evaluate(() => {
      ;[...document.querySelectorAll('button')]
        .find((b) => b.textContent!.trim() === 'Vẫn xem thiệp')!
        .click()
    })
    await page.waitForFunction(() => location.pathname === '/gui-thiep', { timeout: 5000 })
  }, 60000)

  it('tab Con giáp: ô năm sinh ở đầu; nhập 1985 tự chọn Sửu và 2000 tự chọn Thìn; thiệp vẽ lại', async () => {
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.evaluate(() => sessionStorage.clear())
    await page.goto(`${origin}/lam-thiep`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
    await page.evaluate(() => {
      ;[...document.querySelectorAll('.lt-tabs [role="tab"]')]
        .find((b) => b.textContent!.trim() === 'Con giáp')!
        .click()
    })
    await doi(300)
    const vitri = (await page.evaluate(`(() => {
      const o = document.querySelector('#nam-sinh-nhan').getBoundingClientRect()
      const luoi = document.querySelector('.lt-luoi-giap').getBoundingClientRect()
      return { oTruocLuoi: o.bottom <= luoi.top, cao: Math.round(o.height), ngang: document.documentElement.scrollWidth > window.innerWidth }
    })()`)) as { oTruocLuoi: boolean; cao: number; ngang: boolean }
    expect(vitri.oTruocLuoi).toBe(true)
    expect(vitri.cao).toBeGreaterThanOrEqual(48)
    expect(vitri.ngang).toBe(false)
    const anh0 = await page.evaluate(
      () => document.querySelector<HTMLImageElement>('[data-vung="xem-truoc"] img')!.src,
    )
    for (const [nam, con] of [
      ['1985', 'Sửu'],
      ['2000', 'Thìn'],
    ]) {
      await page.focus('#nam-sinh-nhan')
      for (let i = 0; i < 4; i++) await page.keyboard.press('Backspace')
      await page.keyboard.type(nam)
      await doi(500)
      const chon = await page.evaluate(() =>
        [...document.querySelectorAll('.lt-luoi-giap button[aria-pressed="true"]')].map((b) =>
          b.textContent!.trim(),
        ),
      )
      expect(chon, nam).toEqual([con])
    }
    const anh1 = await page.evaluate(
      () => document.querySelector<HTMLImageElement>('[data-vung="xem-truoc"] img')!.src,
    )
    expect(anh1).not.toBe(anh0)
    // năm sinh không nằm trong địa chỉ hay bộ nhớ lâu dài
    expect(page.url()).not.toContain('2000')
    expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('2000')
  }, 60000)
})
