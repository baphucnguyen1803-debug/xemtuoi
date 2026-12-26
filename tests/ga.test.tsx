/** @vitest-environment jsdom */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const CAU_HINH = {
  send_page_view: false,
  allow_google_signals: false,
  allow_ad_personalization_signals: false,
}

type Lenh = [string, unknown, Record<string, unknown>?]
const w = window as unknown as { dataLayer?: ArrayLike<unknown>[] }
const lenh = () => (w.dataLayer ?? []).map((l) => Array.from(l) as Lenh)
const suKien = () =>
  lenh()
    .filter((l) => l[0] === 'event')
    .map((l) => l[1])
const theGtag = () => document.querySelectorAll('script[src*="googletagmanager"]')

let root: Root | null = null

beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers()
  delete w.dataLayer
  document.head.innerHTML = ''
  document.body.innerHTML = ''
  window.scrollTo = () => {}
})
afterEach(() => {
  act(() => root?.unmount())
  root = null
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

async function ve(duong: string) {
  window.history.replaceState(null, '', duong)
  const { default: App } = await import('../src/App')
  const host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => {
    root!.render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    )
  })
}
const bam = (chu: string) =>
  act(async () => {
    ;[...document.querySelectorAll<HTMLElement>('a, button')]
      .find((e) => e.textContent!.trim() === chu)!
      .click()
  })

describe('lamSachUrl', () => {
  it('chỉ giữ 3 tham số utm, bỏ hash', async () => {
    const { lamSachUrl } = await import('../src/lib/ga')
    expect(
      lamSachUrl(
        'https://a.vn/x/ket-qua?nam=1987&gioi=nu&utm_source=thiep&giap=mao&utm_medium=share&utm_campaign=tet&utm_id=9#sao',
      ),
    ).toBe('https://a.vn/x/ket-qua?utm_source=thiep&utm_medium=share&utm_campaign=tet')
    expect(lamSachUrl('https://a.vn/nam-sinh?giap=mao')).toBe('https://a.vn/nam-sinh')
    expect(lamSachUrl('')).toBe('')
  })
})

describe('có VITE_GA_ID', () => {
  beforeEach(() => vi.stubEnv('VITE_GA_ID', 'G-THU123'))

  it('đặt cấu hình và địa chỉ sạch trước js, config; page_view trước xem_ket_qua; tải gtag.js sau khi trang hiện xong', async () => {
    await ve('/ket-qua?nam=1987&gioi=nu&truocTet=0&amLich=1')
    expect(lenh().map((l) => l[0])).toEqual(['set', 'set', 'js', 'config', 'event', 'event'])
    expect(lenh()[0][1]).toEqual(CAU_HINH)
    expect(lenh()[1][1]).toEqual({
      page_location: `${location.origin}/ket-qua`,
      page_referrer: '',
      page_title: 'Kết quả xem tuổi 2027 · Lều báo Happy',
    })
    expect(lenh()[3].slice(1)).toEqual(['G-THU123', CAU_HINH])
    expect(suKien()).toEqual(['page_view', 'xem_ket_qua'])
    expect(theGtag()).toHaveLength(0)
    vi.advanceTimersByTime(1000)
    expect(theGtag()).toHaveLength(1)
    expect(theGtag()[0].getAttribute('src')).toBe('https://www.googletagmanager.com/gtag/js?id=G-THU123')
  })

  it('đổi Nam | Nữ không thêm lượt xem; đổi đường dẫn thì thêm một, kèm trang trước', async () => {
    await ve('/ket-qua?nam=1987&gioi=nu&truocTet=0&amLich=1')
    await bam('Nam')
    expect(location.search).toContain('gioi=nam')
    expect(suKien()).toEqual(['page_view', 'xem_ket_qua'])
    await bam('Xem thêm về tuổi của bạn')
    expect(suKien()).toEqual(['page_view', 'xem_ket_qua', 'page_view'])
    expect(
      lenh()
        .filter((l) => l[0] === 'set')
        .at(-1)![1],
    ).toEqual({
      page_location: `${location.origin}/xem-them`,
      page_referrer: `${location.origin}/ket-qua`,
      page_title: 'Xem thêm về tuổi · Lều báo Happy',
    })
    // Tiêu đề mới phải đặt trước page_view của trang đó
    expect(lenh().slice(-2).map((l) => l[0])).toEqual(['set', 'event'])
    expect(JSON.stringify(lenh())).not.toMatch(/nam=|gioi=|giap=/)
  })

  it('link kết quả sai không tính là xem kết quả', async () => {
    await ve('/ket-qua?nam=abc')
    expect(suKien()).toEqual(['page_view'])
  })

  it('đi hết hành trình: mỗi mục có sự kiện riêng, thu_het_6_muc chỉ gửi một lần, không sự kiện nào kèm tham số', async () => {
    const kho = new Map<string, string>([['xemtuoi-da-thu', '["xem-tuoi","lam-thiep","sticker","rut-loc"]']])
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => kho.get(k) ?? null,
      setItem: (k: string, v: string) => void kho.set(k, v),
      removeItem: (k: string) => void kho.delete(k),
    })
    const tiep = () => act(async () => document.querySelector<HTMLElement>('.ht-tiep')!.click())
    await ve('/xong-dat?giap=mao')
    await tiep()
    expect(location.pathname).toBe('/lich-tet')
    if (!location.search) await act(async () => document.querySelector<HTMLElement>('.zodiac-tile')!.click())
    expect(suKien().filter((t) => t !== 'page_view').sort()).toEqual(
      ['thu_het_6_muc', 'thu_tiep', 'xem_lich_tet', 'xem_xong_dat'],
    )
    await bam('Đổi tuổi')
    await act(async () => document.querySelector<HTMLElement>('.zodiac-tile')!.click())
    expect(suKien().filter((t) => t === 'thu_het_6_muc')).toHaveLength(1)
    const ds = lenh().filter((l) => l[0] === 'event')
    expect(ds.every((l) => l.length === 2)).toBe(true)
    expect(JSON.stringify(lenh())).not.toMatch(/giap=/)
    vi.unstubAllGlobals()
  })

  it('trang đầu ghi rõ dùng Google Analytics', async () => {
    await ve('/')
    expect(document.body.textContent).toContain('không lưu tên và năm sinh của bạn.')
    expect(document.body.textContent).toContain('Web dùng Google Analytics để đếm lượt xem.')
  })
})

describe('không có VITE_GA_ID', () => {
  it('không nạp gì, không ghi dataLayer, không hiện dòng Google Analytics', async () => {
    vi.stubEnv('VITE_GA_ID', '')
    await ve('/')
    await act(async () => document.querySelector<HTMLElement>('[data-muc="xem-tuoi"]')!.click())
    vi.advanceTimersByTime(5000)
    expect(theGtag()).toHaveLength(0)
    expect(w.dataLayer).toBeUndefined()
    root && act(() => root!.unmount())
    root = null
    document.body.innerHTML = ''
    await ve('/')
    expect(document.body.textContent).not.toContain('Google Analytics')
  })
})
