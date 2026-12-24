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

const PORT = 5203
const doi = (ms: number) => new Promise((r) => setTimeout(r, ms))

describe.skipIf(!CHROME)('Ảnh hồ sơ tuổi (trình duyệt)', () => {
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

  it('tên 30 ký tự (dài nhất, rộng nhất) ở 12 tuổi: mọi chữ nằm trong ảnh, tên không chạm đĩa con giáp, tối đa 3 dòng', async () => {
    await page.setViewport({ width: 1200, height: 900 })
    await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
    // Chạy trong trang bằng chuỗi: import() động của Vite không dùng được trong hàm đã qua vitest.
    const kq = (await page.evaluate(`(async () => {
      const ve = await import('/src/anh-tuoi/veAnhTuoi.ts')
      const dl = await import('/src/anh-tuoi/du-lieu-anh-tuoi.ts')
      const TEN = [
        'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM', // 30 chữ rộng nhất
        'Nguyễn Thị Hồng Phúc Anh Thư B', // 30 ký tự, nhiều dấu
        'Nguyễnnnnnnnnnnnnnnnnnnnnnnnnn', // một từ dài dính liền
      ]
      const sai = []
      const ghi = []
      const goc = CanvasRenderingContext2D.prototype.fillText
      CanvasRenderingContext2D.prototype.fillText = function (t, x, y) {
        ghi.push({ t, x, y, w: this.measureText(t).width, can: this.textAlign, font: this.font })
        return goc.apply(this, [t, x, y])
      }
      const canvas = document.createElement('canvas')
      for (const ten of TEN) {
        for (let k = 0; k < 12; k++) {
          const namAm = 1990 + k
          for (const gioi of ['nam', 'nu']) {
            ghi.length = 0
            await ve.veAnhTuoi(canvas, dl.duLieuAnhTuoi({ ten, namAm, gioi }))
            const nhan = ten.slice(0, 6) + '/' + namAm + '/' + gioi
            const tenDong = ghi.filter((g) => g.font.includes('Playfair') && g.t !== 'HỒ SƠ TUỔI 2027')
            if (tenDong.length > 3) sai.push(nhan + ': ' + tenDong.length + ' dòng tên')
            for (const g of tenDong) {
              if (g.x + g.w > 526) sai.push(nhan + ': tên "' + g.t + '" chạm đĩa (' + Math.round(g.x + g.w) + ')')
            }
            for (const g of ghi) {
              const trai = g.can === 'center' ? g.x - g.w / 2 : g.can === 'right' ? g.x - g.w : g.x
              if (trai < 0 || trai + g.w > 1080) sai.push(nhan + ': "' + g.t + '" ra ngoài ảnh')
              if (g.y > 1920) sai.push(nhan + ': "' + g.t + '" dưới đáy ảnh')
            }
          }
        }
      }
      CanvasRenderingContext2D.prototype.fillText = goc
      return { sai, nTen: TEN.length }
    })()`)) as { sai: string[]; nTen: number }
    expect(kq.sai).toEqual([])
  }, 240000)

  it('tên 2–3 dòng: dấu của dòng dưới không chạm chân chữ dòng trên; dòng tuổi mụ ở trên khung kem (y < 680)', async () => {
    await page.setViewport({ width: 1200, height: 900 })
    await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
    const kq = (await page.evaluate(`(async () => {
      const ve = await import('/src/anh-tuoi/veAnhTuoi.ts')
      const dl = await import('/src/anh-tuoi/du-lieu-anh-tuoi.ts')
      const TEN = ['Nguyễn Bá Hồng Phúc', 'Trương Mỹ Ỷ Lệ Quyên', 'Đỗ Nguyễn Hoàng Ngọc Ẩn Ỹ', 'Ấ Ỗ Ệ Ổ Ữ Ặ Ỳ Ý Ẫ Ằ Ề']
      const sai = []
      const thongKe = []
      const ghi = []
      const goc = CanvasRenderingContext2D.prototype.fillText
      CanvasRenderingContext2D.prototype.fillText = function (t, x, y) {
        const m = this.measureText(t)
        ghi.push({ t, y, font: this.font, tren: y - m.actualBoundingBoxAscent, duoi: y + m.actualBoundingBoxDescent })
        return goc.apply(this, [t, x, y])
      }
      const canvas = document.createElement('canvas')
      for (const ten of TEN) {
        for (let k = 0; k < 12; k++) {
          const namAm = 1990 + k
          for (const gioi of ['nam', 'nu']) {
            ghi.length = 0
            await ve.veAnhTuoi(canvas, dl.duLieuAnhTuoi({ ten, namAm, gioi }))
            const nhan = ten + '/' + namAm + '/' + gioi
            const dong = ghi.filter((g) => g.font.includes('Playfair') && g.t !== 'HỒ SƠ TUỔI 2027')
            for (let i = 1; i < dong.length; i++) {
              const hở = dong[i].tren - dong[i - 1].duoi
              if (hở < 4) sai.push(nhan + ': dòng ' + (i + 1) + ' chạm dòng trên (hở ' + Math.round(hở) + 'px)')
            }
            const mu = ghi.find((g) => g.t.includes('tuổi mụ'))
            if (!mu) sai.push(nhan + ': không thấy dòng tuổi mụ')
            else if (mu.duoi >= 680) sai.push(nhan + ': dòng tuổi mụ xuống y=' + Math.round(mu.duoi))
            if (dong.length > 3) sai.push(nhan + ': ' + dong.length + ' dòng tên')
            thongKe.push(dong.length)
          }
        }
      }
      CanvasRenderingContext2D.prototype.fillText = goc
      return { sai, coNhieuDong: thongKe.some((n) => n >= 2) }
    })()`)) as { sai: string[]; coNhieuDong: boolean }
    expect(kq.sai).toEqual([])
    expect(kq.coNhieuDong).toBe(true)
  }, 240000)

  it('trang /anh-tuoi 390×844: xem trước hiện, nút Tải ảnh về nằm trong màn hình đầu, không tràn ngang, ô tên ≥ 48px', async () => {
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/anh-tuoi?nam=1995&gioi=nam&truocTet=0`, {
      waitUntil: 'networkidle0',
      timeout: 60000,
    })
    await page.waitForSelector('.anh-tuoi-khung img', { timeout: 20000 })
    const k = (await page.evaluate(`(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect()
      const img = document.querySelector('.anh-tuoi-khung img')
      return {
        nut: r('.btn-primary').bottom, vh: innerHeight,
        ngang: document.documentElement.scrollWidth > innerWidth,
        o: r('#ten-anh-tuoi').height,
        anhRong: Math.round(r('.anh-tuoi-khung img').width), anhCao: Math.round(r('.anh-tuoi-khung img').height),
        thuc: img.naturalWidth + 'x' + img.naturalHeight,
      }
    })()`)) as {
      nut: number
      vh: number
      ngang: boolean
      o: number
      anhRong: number
      anhCao: number
      thuc: string
    }
    expect(k.thuc).toBe('1080x1920')
    expect(k.nut).toBeLessThanOrEqual(k.vh)
    expect(k.ngang).toBe(false)
    expect(k.o).toBeGreaterThanOrEqual(48)
    expect(Math.abs(k.anhRong / k.anhCao - 1080 / 1920)).toBeLessThan(0.01)
  }, 90000)

  it('gõ tên: ảnh xem trước đổi sau ~300ms, URL không đổi', async () => {
    const truoc = await page.evaluate(
      () => (document.querySelector('.anh-tuoi-khung img') as HTMLImageElement).src,
    )
    await page.type('#ten-anh-tuoi', 'Hồng Phúc')
    await doi(150)
    expect(
      await page.evaluate(() => (document.querySelector('.anh-tuoi-khung img') as HTMLImageElement).src),
    ).toBe(truoc)
    let sau = truoc
    for (let i = 0; i < 40 && sau === truoc; i++) {
      await doi(100)
      sau = await page.evaluate(() => (document.querySelector('.anh-tuoi-khung img') as HTMLImageElement).src)
    }
    expect(sau).not.toBe(truoc)
    expect(page.url()).not.toContain('Ph')
    expect(
      await page.evaluate(() => JSON.stringify({ ...sessionStorage }) + JSON.stringify({ ...localStorage })),
    ).not.toContain('Phúc')
  }, 90000)
})
