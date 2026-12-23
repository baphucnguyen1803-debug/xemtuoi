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

/** Trang làm thiệp ở màn thấp: mọi lựa chọn ở 4 tab bấm được, xem trước vẫn thấy. */
const KIEM_BAM_DUOC = `async () => {
  const doi = (ms) => new Promise((r) => setTimeout(r, ms))
  const sai = []
  const vh = window.innerHeight
  const khung = () => document.querySelector('[data-vung="xem-truoc"]')
  const thanh = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Xem thiệp').parentElement
  const caoXemTruoc = () => khung().getBoundingClientRect().height

  // Xem trước ≤ 24vh khi chưa cuộn (chừa chỗ cho hai ô Gửi / Từ dưới ảnh)
  window.scrollTo(0, 0)
  await doi(300)
  if (caoXemTruoc() > vh * 0.24 + 1) sai.push('xem trước ' + Math.round(caoXemTruoc()) + ' > 24vh (' + Math.round(vh * 0.24) + ')')

  // Padding đáy = cao thanh + 16
  const main = document.querySelector('main')
  const pad = parseFloat(getComputedStyle(main).paddingBottom)
  const caoThanh = thanh.getBoundingClientRect().height
  if (Math.abs(pad - (caoThanh + 16)) > 1.5) sai.push('padding-bottom ' + pad + ' ≠ thanh ' + caoThanh + ' + 16')

  const tabs = [...document.querySelectorAll('.lt-tabs [role="tab"]')]
  for (const tab of tabs) {
    tab.click()
    await doi(350)
    const bang = document.getElementById(tab.getAttribute('aria-controls'))
    const muc = [...bang.querySelectorAll('button, input, textarea, select')].filter((e) => !e.disabled && e.offsetParent !== null)
    if (muc.length === 0) sai.push(tab.textContent + ': không có lựa chọn')
    for (const e of muc) {
      // Cuộn sao cho phần tử nằm ngay dưới xem trước (hoặc xa nhất có thể), lặp 2 lần vì xem trước đổi cao khi cuộn
      for (let lan = 0; lan < 2; lan++) {
        const dinh = document.querySelector('.lt-dinh').getBoundingClientRect().bottom
        const dich = e.getBoundingClientRect().top + window.scrollY - (dinh + 8)
        window.scrollTo(0, Math.max(0, dich))
        await doi(260)
      }
      const r = e.getBoundingClientRect()
      const dinh2 = document.querySelector('.lt-dinh').getBoundingClientRect().bottom
      const dayThanh = thanh.getBoundingClientRect().top
      const nhan = tab.textContent + ' › ' + (e.textContent || e.id || e.tagName).trim().slice(0, 24)
      if (r.height > dayThanh - dinh2) continue
      if (r.top < dinh2 - 1 || r.bottom > dayThanh + 1) { sai.push(nhan + ': ngoài vùng thấy ' + Math.round(r.top) + '..' + Math.round(r.bottom) + ' (' + Math.round(dinh2) + '..' + Math.round(dayThanh) + ')'); continue }
      const diem = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      if (!diem || !(diem === e || e.contains(diem) || (e.closest('label') && e.closest('label').contains(diem)))) sai.push(nhan + ': bị che bởi ' + (diem ? diem.tagName + '.' + diem.className : 'không có'))
      // xem trước vẫn thấy
      const x = khung().getBoundingClientRect()
      if (x.top < 0 || x.bottom > dayThanh || x.height < 0.17 * vh - 1) sai.push(nhan + ': xem trước mất ' + Math.round(x.top) + '..' + Math.round(x.bottom))
    }
  }
  return sai
}`

/** Cuộn trong vùng chọn → xem trước thu còn ~18vh. */
const KIEM_THU_NHO = `async () => {
  const doi = (ms) => new Promise((r) => setTimeout(r, ms))
  const vh = window.innerHeight
  document.querySelector('#tab-loi').click()
  await doi(100)
  window.scrollTo(0, 0)
  await doi(300)
  const truoc = document.querySelector('[data-vung="xem-truoc"]').getBoundingClientRect().height
  window.scrollTo(0, 220)
  await doi(400)
  const sau = document.querySelector('[data-vung="xem-truoc"]').getBoundingClientRect().height
  window.scrollTo(0, 0)
  await doi(400)
  const veLai = document.querySelector('[data-vung="xem-truoc"]').getBoundingClientRect().height
  return { vh, truoc, sau, veLai, cuonDuoc: document.documentElement.scrollHeight > vh + 220 }
}`

/** Nhãn của vòng con giáp không giao ảnh con giáp nào và nằm trong màn hình. */
const KIEM_NHAN = `() => {
  const giao = (a, b) => a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5
  const loi = []
  const nhan = [...document.querySelectorAll('.bd-nhan-vong')]
  if (nhan.length !== 1) loi.push('số nhãn ' + nhan.length)
  const hinh = [...document.querySelectorAll('.bd-vong .bd-hinh')].map((h) => h.getBoundingClientRect())
  for (const n of nhan) {
    const r = n.getBoundingClientRect()
    hinh.forEach((h, i) => { if (giao(r, h)) loi.push('nhãn "' + n.textContent + '" đè con giáp thứ ' + i) })
    if (r.left < 0 || r.right > window.innerWidth) loi.push('nhãn tràn màn hình ' + Math.round(r.left) + '..' + Math.round(r.right))
    // Nhãn cách mép thẻ chứa nó ít nhất 8px (kể cả Thìn, Tuất sát hai bên)
    const the = n.closest('.card') || n.closest('.bd')
    const t = the.getBoundingClientRect()
    if (r.left - t.left < 8 || t.right - r.right < 8) loi.push('nhãn "' + n.textContent + '" cách mép thẻ ' + Math.round(r.left - t.left) + '/' + Math.round(t.right - r.right) + 'px')
  }
  // con giáp (hình tròn) không đè nhau, kể cả con được phóng to
  for (let i = 0; i < hinh.length; i++) for (let j = i + 1; j < hinh.length; j++) {
    const a = hinh[i], b = hinh[j]
    const d = Math.hypot(a.left + a.width / 2 - b.left - b.width / 2, a.top + a.height / 2 - b.top - b.height / 2)
    if (d < (a.width + b.width) / 2 - 1) loi.push('con giáp ' + i + ' đè con giáp ' + j)
  }
  if (document.documentElement.scrollWidth > window.innerWidth) loi.push('trang cuộn ngang')
  return loi
}`

describe.skipIf(!CHROME)('đợt review UI: màn thấp, nhãn vòng, thanh dính đáy', () => {
  let server: ViteDevServer
  let browser: Browser
  let page: Page
  let origin = ''

  beforeAll(async () => {
    server = await createServer({
      base: '/',
      server: { port: 5198, strictPort: true, host: '127.0.0.1' },
      logLevel: 'error',
    })
    await server.listen()
    origin = 'http://127.0.0.1:5198'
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

  it('làm thiệp 375×667: xem trước ≤ 24vh, mọi lựa chọn ở 4 tab bấm được và không bị thanh che', async () => {
    await page.setViewport({ width: 375, height: 667, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/lam-thiep`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
    const sai = (await page.evaluate(`(${KIEM_BAM_DUOC})()`)) as string[]
    expect(sai).toEqual([])
  }, 90000)

  it('làm thiệp 375×667: cuộn trong vùng chọn thì xem trước thu còn ~18vh, về đầu trang thì trả lại', async () => {
    await page.setViewport({ width: 375, height: 667, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/lam-thiep`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
    const k = (await page.evaluate(`(${KIEM_THU_NHO})()`)) as {
      vh: number
      truoc: number
      sau: number
      veLai: number
      cuonDuoc: boolean
    }
    expect(k.cuonDuoc).toBe(true)
    expect(k.truoc).toBeLessThanOrEqual(k.vh * 0.24 + 1)
    expect(k.sau).toBeLessThanOrEqual(k.vh * 0.18 + 1)
    expect(k.sau).toBeGreaterThanOrEqual(k.vh * 0.17)
    expect(k.veLai).toBeLessThanOrEqual(k.vh * 0.24 + 1)
  }, 60000)

  it('làm thiệp 390×844: màn cao: xem trước 36vh (chừa chỗ cho Gửi / Từ dưới ảnh)', async () => {
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/lam-thiep`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.waitForSelector('[data-vung="xem-truoc"] img', { timeout: 20000 })
    const h = await page.evaluate(
      () => document.querySelector('[data-vung="xem-truoc"]')!.getBoundingClientRect().height / window.innerHeight,
    )
    expect(h).toBeGreaterThan(0.35)
    expect(h).toBeLessThan(0.37)
  }, 60000)

  for (const w of [375, 360]) {
    it(`bước 2 và "Xem cả vòng" ${w}px: nhãn Bạn ở ngoài vòng, 12 tuổi không đè con giáp nào`, async () => {
      await page.setViewport({ width: w, height: 800, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
      for (let nam = 1996; nam <= 2007; nam++) {
        await page.goto(`${origin}/xem-them?nam=${nam}&gioi=nam`, { waitUntil: 'domcontentloaded', timeout: 60000 })
        await page.waitForSelector('.bd .bd-vong')
        const bam = async (chu: string, ms = 700) => {
          await page.evaluate((c) => {
            ;[...document.querySelectorAll('.bd button')].find((b) => b.textContent!.trim() === c)!.click()
          }, chu)
          await doi(ms)
        }
        await bam('Tiếp')
        const l2 = (await page.evaluate(`(${KIEM_NHAN})()`)) as string[]
        // Con giáp Mùi (2003) cũng là "Bạn" nhưng nhãn Năm Dê không có ở bước 2 → vẫn 1 nhãn "Bạn"
        expect(l2, `bước 2 · sinh ${nam}`).toEqual([])
        await bam('Tiếp', 100)
        await bam('Xem cả vòng')
        const l4 = (await page.evaluate(`(${KIEM_NHAN})()`)) as string[]
        expect(l4, `cả vòng · sinh ${nam}`).toEqual([])
      }
    }, 240000)
  }

  it('bước 1: nhãn Năm Dê ở trên đỉnh, ngoài vòng, không đè con giáp', async () => {
    await page.setViewport({ width: 375, height: 800, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/xem-them?nam=1995&gioi=nam`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.waitForSelector('.bd .bd-vong')
    await doi(1300)
    expect((await page.evaluate(`(${KIEM_NHAN})()`)) as string[]).toEqual([])
    const tren = await page.evaluate(() => {
      const n = document.querySelector('.bd-nhan-vong')!.getBoundingClientRect()
      const v = document.querySelector('.bd-vong')!.getBoundingClientRect()
      return n.bottom <= v.top + v.height * 0.2
    })
    expect(tren).toBe(true)
  }, 60000)

  it('kết quả 375×667: nội dung chừa chỗ cho thanh Làm thiệp Tết; cuộn tới mỗi mục không bị che', async () => {
    await page.setViewport({ width: 375, height: 667, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
    await page.goto(`${origin}/ket-qua?nam=1995&gioi=nam`, { waitUntil: 'networkidle0', timeout: 60000 })
    await page.waitForSelector('.sticky-cta')
    await doi(300)
    const kq = (await page.evaluate(async () => {
      const sai: string[] = []
      const thanh = document.querySelector('.sticky-cta')!.getBoundingClientRect()
      const main = document.querySelector('main')!
      const pad = parseFloat(getComputedStyle(main).paddingBottom)
      if (Math.abs(pad - (thanh.height + 16)) > 1.5) sai.push(`padding-bottom ${pad} ≠ ${thanh.height} + 16`)
      if (getComputedStyle(document.querySelector('.sticky-cta')!).position !== 'fixed') sai.push('thanh không cố định')
      // cuối trang: phần tử cuối cùng cách thanh ≥ 16px
      window.scrollTo(0, document.documentElement.scrollHeight)
      await new Promise((r) => setTimeout(r, 100))
      const cuoi = [...main.querySelectorAll('a, p')].filter((e) => !e.closest('.sticky-cta')).pop()!.getBoundingClientRect()
      const day = document.querySelector('.sticky-cta')!.getBoundingClientRect().top
      if (day - cuoi.bottom < 15) sai.push(`mục cuối cách thanh ${Math.round(day - cuoi.bottom)}px`)
      // cuộn tới từng tiêu đề mục (block: end) → không nằm dưới thanh
      for (const t of main.querySelectorAll('li.card > strong')) {
        t.scrollIntoView({ block: 'end' })
        await new Promise((r) => setTimeout(r, 30))
        const r = t.getBoundingClientRect()
        const top = document.querySelector('.sticky-cta')!.getBoundingClientRect().top
        if (r.bottom > top - 15) sai.push(`tiêu đề "${t.textContent}" bị che: ${Math.round(r.bottom)} / ${Math.round(top)}`)
      }
      return sai
    })) as string[]
    expect(kq).toEqual([])
  }, 60000)
})
