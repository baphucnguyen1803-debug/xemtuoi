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

type Khung = { top: number; bottom: number; cao: number; thanhDuoi: number }

const DO_KHUNG = `() => {
  const r = document.querySelector('[data-vung="xem-truoc"]').getBoundingClientRect()
  const nut = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Xem thiệp')
  return { top: r.top, bottom: r.bottom, cao: window.innerHeight, thanhDuoi: nut.parentElement.getBoundingClientRect().top }
}`

/** Bấm từng tab rồi từng lựa chọn trong bảng (cả khi trang đã cuộn xuống). */
const BAM_HET = `async () => {
  const doi = (ms) => new Promise((r) => setTimeout(r, ms))
  const sai = []
  const kiem = (nhan) => {
    const khung = document.querySelector('[data-vung="xem-truoc"]')
    const r = khung.getBoundingClientRect()
    const anh = khung.querySelector('img')
    const a = anh ? anh.getBoundingClientRect() : null
    const tabs = document.querySelector('.lt-tabs').getBoundingClientRect()
    const nut = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Xem thiệp')
    const day = nut.parentElement.getBoundingClientRect().top
    const loi = []
    if (r.top < 0 || r.bottom > day || r.height < 120) loi.push('khung ' + Math.round(r.top) + '..' + Math.round(r.bottom) + ' / ' + Math.round(day))
    if (!a || a.height < 100) loi.push('chưa thấy ảnh')
    else if (a.top < r.top - 1 || a.bottom > r.bottom + 1 || a.left < r.left - 1 || a.right > r.right + 1) loi.push('ảnh tràn khung ' + Math.round(a.top) + '..' + Math.round(a.bottom))
    if (khung.querySelector('.lt-kho')) loi.push('còn nút đổi khổ')
    if (tabs.top < r.bottom - 1 || tabs.bottom > day) loi.push('tab bị che ' + Math.round(tabs.top))
    if (loi.length) sai.push(nhan + ': ' + loi.join('; '))
  }
  const tabs = [...document.querySelectorAll('.lt-tabs [role="tab"]')]
  for (const tab of tabs) {
    tab.click()
    await doi(60)
    kiem('tab ' + tab.textContent)
    const bang = document.getElementById(tab.getAttribute('aria-controls'))
    const nut = [...bang.querySelectorAll('button')].filter((b) => !b.disabled)
    for (const b of nut.slice(0, 8)) {
      if (b.textContent.trim() === 'Xem thiệp') continue
      b.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      b.click()
      await doi(40)
      kiem(tab.textContent + ' › ' + b.textContent.trim().slice(0, 20))
    }
    window.scrollTo(0, document.body.scrollHeight)
    await doi(40)
    kiem(tab.textContent + ' cuộn cuối')
  }
  return sai
}`

/** Mẫu và Con giáp là lưới, không vuốt ngang: mọi ô nằm trong màn hình, chạm ≥ 48px. */
const KIEM_LUOI = `async () => {
  const sai = []
  const ghi = async (ten, id, cot, hang, tong) => {
    document.querySelector('#tab-' + id).click()
    await new Promise((r) => setTimeout(r, 80))
    const o = [...document.querySelectorAll('#bang-' + id + ' .lt-o')]
    if (o.length !== tong) sai.push(ten + ': ' + o.length + ' ô')
    const hangY = new Set(o.map((b) => Math.round(b.getBoundingClientRect().top)))
    if (hangY.size !== hang) sai.push(ten + ': ' + hangY.size + ' hàng, cần ' + hang)
    for (const b of o) {
      const r = b.getBoundingClientRect()
      if (r.left < 0 || r.right > window.innerWidth) sai.push(ten + ' ' + b.textContent.trim() + ' tràn ngang')
      if (r.width < 48 || r.height < 48) sai.push(ten + ' ' + b.textContent.trim() + ' nhỏ ' + Math.round(r.width) + 'x' + Math.round(r.height))
      if (b.scrollWidth > b.clientWidth + 1) sai.push(ten + ' ' + b.textContent.trim() + ' chữ tràn ô')
    }
    const luoi = document.querySelector('#bang-' + id + ' [class^="lt-luoi"]')
    if (luoi.scrollWidth > luoi.clientWidth + 1) sai.push(ten + ': lưới cuộn ngang')
  }
  await ghi('Mẫu', 'mau', 3, 4, 12)
  // Mỗi ô: dải trên 3:1 + tên bên dưới; ô đang chọn có tick; cả bảng Mẫu không cao hơn một màn hình
  document.querySelector('#tab-mau').click()
  await new Promise((r) => setTimeout(r, 80))
  for (const o of document.querySelectorAll('#bang-mau .lt-o-mau')) {
    const a = o.querySelector('.lt-o-anh').getBoundingClientRect()
    const ti = a.width / a.height
    if (Math.abs(ti - 3) > 0.05) sai.push('Mẫu ' + o.textContent.trim() + ': dải ' + Math.round(a.width) + 'x' + Math.round(a.height) + ' không phải 3:1')
    if (a.width > 130) sai.push('Mẫu ' + o.textContent.trim() + ': dải rộng ' + Math.round(a.width))
    const ten = o.querySelector('.lt-o-ten')
    if (!ten.textContent.trim()) sai.push('Mẫu thiếu tên')
    if (ten.getBoundingClientRect().height > 28) sai.push('Mẫu ' + ten.textContent + ': tên quá 1 dòng')
    if (o.getAttribute('title') !== ten.textContent) sai.push('Mẫu ' + ten.textContent + ': thiếu title đầy đủ')
    const moi = o.querySelector('.lt-moi')
    if (moi) {
      const m = moi.getBoundingClientRect()
      if (m.right > a.right + 0.5 || m.top < a.top - 0.5 || m.right < a.right - 8) sai.push('Mẫu ' + ten.textContent + ': nhãn Mới không ở góc trên phải thumbnail')
      if (m.bottom > a.bottom + 0.5) sai.push('Mẫu ' + ten.textContent + ': nhãn Mới tràn khỏi thumbnail')
    }
  }
  if (document.querySelectorAll('#bang-mau .lt-o-mau[aria-pressed="true"] .lt-dang-tick').length !== 1) sai.push('Mẫu đang chọn thiếu tick')
  const caoMau = document.getElementById('bang-mau').getBoundingClientRect().height
  // 12 mẫu + hàng chip lọc cao không quá một màn hình
  if (caoMau > window.innerHeight) sai.push('Tab Mẫu cao ' + Math.round(caoMau) + ' > màn hình ' + window.innerHeight)
  document.querySelector('#tab-mau').click()
  for (const b of document.querySelectorAll('#bang-mau .lt-loc-nut')) {
    const r = b.getBoundingClientRect()
    if (r.height < 48) sai.push('Chip lọc ' + b.textContent + ' cao ' + Math.round(r.height))
    if (r.left < 0 || r.right > window.innerWidth) sai.push('Chip lọc ' + b.textContent + ' tràn ngang')
  }
  if (document.querySelectorAll('#bang-mau .lt-loc-nut').length !== 4) sai.push('Thiếu chip lọc')
  await ghi('Con giáp', 'giap', 6, 2, 12)
  if (document.documentElement.scrollWidth > window.innerWidth) sai.push('trang cuộn ngang')
  return sai
}`

const VE_HAI_BAN = `async () => {
  const mod = await import('/src/thiep/veThiep.ts')
  const goc = { mau: 'troi-xanh-mai-vang', rigId: 'mui', gui: 'Mẹ yêu', tu: 'Phúc', loiChuc: 'Chúc mẹ năm mới mạnh khoẻ.' }
  const a = document.createElement('canvas')
  const b = document.createElement('canvas')
  await mod.veThiep(a, goc)
  await mod.veThiep(b, { ...goc, mauNhan: ['#2F6FD6', '#1F1F1F', '#9AA0A6'] })
  const da = a.getContext('2d').getImageData(0, 0, a.width, a.height).data
  const db = b.getContext('2d').getImageData(0, 0, b.width, b.height).data
  let lechVien = 0
  let lechTong = 0
  for (let y = 0; y < a.height; y++) {
    for (let x = 0; x < a.width; x++) {
      const i = (y * a.width + x) * 4
      const lech = Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 24
      if (!lech) continue
      lechTong++
      if (x < 48 || x >= a.width - 48) lechVien++
    }
  }
  return { lechVien, lechTong, tong: a.width * a.height }
}`

describe.skipIf(!CHROME)('trang làm thiệp trong trình duyệt', () => {
  let server: ViteDevServer
  let browser: Browser
  let page: Page
  let origin = ''

  beforeAll(async () => {
    server = await createServer({
      base: '/',
      server: { port: 5194, strictPort: true, host: '127.0.0.1' },
      logLevel: 'error',
    })
    await server.listen()
    origin = 'http://127.0.0.1:5194'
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
    it(`xem trước luôn trong màn hình khi bấm mọi tab/lựa chọn ở ${man.w}×${man.h}`, async () => {
      await page.setViewport({ width: man.w, height: man.h, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
      await page.goto(`${origin}/lam-thiep`, { waitUntil: 'networkidle0', timeout: 60000 })
      await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
      const dau = (await page.evaluate(`(${DO_KHUNG})()`)) as Khung
      expect(dau.top).toBeGreaterThanOrEqual(0)
      expect(dau.bottom).toBeLessThanOrEqual(dau.thanhDuoi)
      expect((await page.evaluate(`(${KIEM_LUOI})()`)) as string[]).toEqual([])
      const sai = (await page.evaluate(`(${BAM_HET})()`)) as string[]
      expect(sai).toEqual([])
    }, 60000)
  }

  it('đổi bảng màu: màu nhấn đổi, nền giữ nguyên', async () => {
    await page.setViewport({ width: 1000, height: 800, deviceScaleFactor: 1 })
    await page.goto(`${origin}/`, { waitUntil: 'networkidle0', timeout: 60000 })
    const kq = (await page.evaluate(async (src) => {
      const fn = (0, eval)(src) as () => Promise<{ lechVien: number; lechTong: number; tong: number }>
      return fn()
    }, VE_HAI_BAN)) as { lechVien: number; lechTong: number; tong: number }
    expect(kq.lechVien).toBe(0)
    expect(kq.lechTong / kq.tong).toBeGreaterThan(0.02)
  }, 60000)
})
