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

  /** Số đo trước khi sửa (9c949d3): ảnh xem trước và chiều cao vùng dính trên cùng. */
  const CU = {
    '360x640': { rong: 77, cao: 138, dinh: 304 },
    '375x667': { rong: 81, cao: 144, dinh: 310 },
    '390x844': { rong: 162, cao: 288, dinh: 454 },
  } as const

  async function vaoLamThiep(w: number, h: number) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.evaluate(() => sessionStorage.clear())
    await page.goto(`${origin}/lam-thiep`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
    await doi(300)
  }

  for (const [w, h] of [
    [360, 640],
    [375, 667],
    [390, 844],
  ] as const) {
    it(`làm thiệp ${w}×${h}: ảnh bên trái (~40–55% bề ngang), Gửi / Từ chồng nhau bên phải, ảnh to hơn và vùng dính không cao hơn trước`, async () => {
      await vaoLamThiep(w, h)
      const k = (await page.evaluate(`(() => {
        const r = (s) => document.querySelector(s).getBoundingClientRect()
        const xt = r('[data-vung="xem-truoc"]'), anh = r('[data-vung="xem-truoc"] img'), hang = r('[data-vung="ten-nguoi"]')
        const gui = r('#gui'), tu = r('#tu'), dinh = r('.lt-dinh'), tabs = r('.lt-tabs')
        const nhanGui = r('label[for="gui"]'), nhanTu = r('label[for="tu"]')
        const bar = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Xem thiệp').parentElement.getBoundingClientRect()
        const hangDinh = r('.lt-hang-dinh')
        const dong = [...document.querySelectorAll('.lt-tab')].map((t) => { const g = document.createRange(); g.selectNodeContents(t); return g.getClientRects().length })
        return {
          anh: [anh.width, anh.height],
          tiLe: xt.width / hangDinh.width,
          ben: hang.left >= xt.right - 0.5,
          chong: tu.top >= gui.bottom && Math.abs(tu.left - gui.left) < 1 && Math.abs(tu.width - gui.width) < 1,
          nhanTrenO: nhanGui.bottom <= gui.top + 1 && nhanTu.bottom <= tu.top + 1,
          caoO: [gui.height, tu.height],
          rongO: gui.width,
          trongMan: gui.left >= 0 && gui.right <= window.innerWidth,
          dinh: dinh.height,
          conLai: bar.top - dinh.bottom,
          vh: window.innerHeight,
          ngang: document.documentElement.scrollWidth > window.innerWidth,
          tab: [...document.querySelectorAll('.lt-tabs [role="tab"]')].map((t) => t.textContent.trim()),
          tabRong: tabs.width,
          cotTab: getComputedStyle(document.querySelector('.lt-tabs')).gridTemplateColumns.split(' ').length,
          dong,
          taoTab: [...document.querySelectorAll('.lt-tab')].map((t) => t.getBoundingClientRect().width),
        }
      })()`)) as Record<string, any>
      const cu = CU[`${w}x${h}` as keyof typeof CU]
      expect(k.anh[0], 'ảnh rộng hơn trước').toBeGreaterThan(cu.rong)
      expect(k.anh[1], 'ảnh cao hơn trước').toBeGreaterThan(cu.cao)
      expect(k.dinh, 'vùng dính không cao hơn trước').toBeLessThanOrEqual(cu.dinh)
      expect(k.tiLe).toBeGreaterThan(0.38)
      expect(k.tiLe).toBeLessThan(0.55)
      expect(k.ben && k.chong && k.nhanTrenO && k.trongMan).toBe(true)
      for (const c of k.caoO) expect(c).toBeGreaterThanOrEqual(48)
      expect(k.rongO).toBeGreaterThanOrEqual(130)
      expect(k.ngang).toBe(false)
      expect(k.tab).toEqual(['Mẫu', 'Con giáp', 'Màu', 'Lời chúc'])
      expect(k.cotTab).toBe(4)
      expect(new Set(k.taoTab.map((x: number) => Math.round(x))).size).toBe(1)
      // chữ trong tab nằm trên 1 dòng khi đủ chỗ (từ 375px)
      if (w >= 375) expect(k.dong).toEqual([1, 1, 1, 1])
      // vẫn chừa ≥ 25% màn hình cho lựa chọn
      expect(k.conLai).toBeGreaterThanOrEqual(k.vh * 0.25)
    }, 60000)
  }

  it('nhắc điền ô Gửi: ảnh xem trước giữ nguyên kích thước, không thu nhỏ', async () => {
    for (const [w, h] of [
      [360, 640],
      [390, 844],
    ] as const) {
      await vaoLamThiep(w, h)
      const do_ = () =>
        page.evaluate(() => {
          const r = document.querySelector('[data-vung="xem-truoc"] img')!.getBoundingClientRect()
          const k = document.querySelector('[data-vung="xem-truoc"]')!.getBoundingClientRect()
          return [r.width, r.height, k.width, k.height]
        })
      const truoc = await do_()
      await page.evaluate(() => {
        ;[...document.querySelectorAll('button')].find((b) => b.textContent!.trim() === 'Xem thiệp')!.click()
      })
      await doi(700)
      expect(await page.evaluate(() => !!document.querySelector('.lt-nhac')), `${w}`).toBe(true)
      expect(await page.evaluate(() => document.activeElement?.id)).toBe('gui')
      const sau = await do_()
      for (let i = 0; i < 4; i++)
        expect(Math.abs(sau[i] - truoc[i]), `${w}×${h} số đo ${i}`).toBeLessThanOrEqual(0.5)
      // gõ vào ô Gửi cũng không thu nhỏ
      await page.keyboard.type('Bà')
      await doi(500)
      const goTen = await do_()
      for (let i = 0; i < 4; i++) expect(Math.abs(goTen[i] - truoc[i])).toBeLessThanOrEqual(0.5)
      expect(await page.evaluate(() => !!document.querySelector('.lt-nhac'))).toBe(false)
    }
  }, 90000)

  it('trang không có nút Quay lại: thẻ nằm dưới logo góc phải ở 360px và 390px', async () => {
    for (const w of [360, 390]) {
      await page.setViewport({ width: w, height: 800, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
      for (const duong of ['/ket-qua?nam=abc&gioi=nam', '/khong-co-trang-nay', '/gui-thiep']) {
        await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
        await page.evaluate(() => sessionStorage.clear())
        await page.goto(`${origin}${duong}`, { waitUntil: 'networkidle0', timeout: 60000 })
        const k = (await page.evaluate(`(() => {
          const logo = document.querySelector('.header-logo').getBoundingClientRect()
          const the = document.querySelector('main.card').getBoundingClientRect()
          const tieuDe = document.querySelector('main.card h1, main.card p').getBoundingClientRect()
          return { logoDay: logo.bottom, theTren: the.top, chuTren: tieuDe.top, ngang: document.documentElement.scrollWidth > window.innerWidth,
            h1: document.querySelector('main.card h1')?.textContent ?? '', nut: [...document.querySelectorAll('main.card a')].map((a) => a.textContent) }
        })()`)) as {
          logoDay: number
          theTren: number
          chuTren: number
          ngang: boolean
          h1: string
          nut: string[]
        }
        expect(k.theTren, `${w} ${duong}`).toBeGreaterThanOrEqual(k.logoDay + 8)
        expect(k.chuTren).toBeGreaterThan(k.logoDay)
        expect(k.ngang).toBe(false)
        if (duong === '/khong-co-trang-nay') {
          expect(k.h1).toBe('Không tìm thấy trang này')
          expect(k.nut).toEqual(['Về trang đầu'])
        }
      }
    }
  }, 120000)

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

  it('kết quả 360 và 390: công tắc Nam | Nữ cao ≥ 44px, nền navy chữ trắng khi chọn, khung bo 14px; bấm Nữ không cuộn trang', async () => {
    for (const w of [360, 390]) {
      await page.setViewport({ width: w, height: 800, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
      await page.goto(`${origin}/ket-qua?nam=1995&gioi=nam&truocTet=0`, {
        waitUntil: 'networkidle0',
        timeout: 60000,
      })
      const dau = (await page.evaluate(`(() => {
        const g = document.querySelector('.kq-gioi'), nut = [...g.querySelectorAll('button')]
        const c = getComputedStyle(nut[0])
        const xem = [...document.querySelectorAll('a')].find((a) => a.textContent.trim() === 'Xem tuổi người khác')
        const gr = g.getBoundingClientRect(), xr = xem.getBoundingClientRect()
        const the = g.closest('.card').getBoundingClientRect()
        return {
          cao: nut.map((b) => Math.round(b.getBoundingClientRect().height)),
          chon: [c.backgroundColor, c.color],
          khung: getComputedStyle(g).borderRadius,
          xemRong: Math.round(xr.width), theRong: Math.round(the.width),
          xemDuoi: xr.top >= gr.bottom, xemCao: Math.round(xr.height),
          xemVien: getComputedStyle(xem).borderTopWidth,
          ngang: document.documentElement.scrollWidth > innerWidth,
        }
      })()`)) as Record<string, any>
      for (const c of dau.cao) expect(c).toBeGreaterThanOrEqual(44)
      expect(dau.chon).toEqual(['rgb(31, 58, 104)', 'rgb(255, 255, 255)'])
      expect(dau.khung).toBe('14px')
      expect(dau.xemDuoi).toBe(true)
      expect(dau.xemCao).toBeGreaterThanOrEqual(48)
      expect(dau.xemRong).toBeGreaterThan(dau.theRong - 60)
      expect(dau.ngang).toBe(false)
      // cuộn xuống rồi bấm Nữ: vị trí cuộn giữ nguyên
      await page.evaluate(() => window.scrollTo(0, 120))
      await doi(200)
      const y0 = await page.evaluate(() => window.scrollY)
      await page.evaluate(() => {
        ;[...document.querySelectorAll('.kq-gioi button')]
          .find((b) => b.textContent!.trim() === 'Nữ')!
          .click()
      })
      await doi(400)
      const sau = (await page.evaluate(
        `({ y: scrollY, url: location.search, nu: [...document.querySelectorAll('.kq-gioi button')].map((b) => b.getAttribute('aria-pressed')), len: history.length })`,
      )) as {
        y: number
        url: string
        nu: string[]
        len: number
      }
      expect(sau.y).toBe(y0)
      expect(sau.url).toBe('?nam=1995&gioi=nu&truocTet=0')
      expect(sau.nu).toEqual(['false', 'true'])
    }
  }, 90000)
})
