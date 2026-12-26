/** @vitest-environment jsdom */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { CAC_MUC, KEY_DA_THU, KEY_GIAP, ghiDaThu, mucDaThu, mucTiepTheo } from '../src/lib/hanh-trinh'

vi.mock('../src/components/ConGiapView', () => ({ ConGiapView: () => null }))
vi.mock('../src/vui-tet/ve', async (goc) => ({
  ...(await goc<typeof import('../src/vui-tet/ve')>()),
  veSticker: async () => {},
  veLoc: async () => {},
}))
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | null = null
let h: HTMLDivElement
async function ve(duong: string) {
  act(() => root?.unmount())
  h?.remove()
  h = document.createElement('div')
  document.body.appendChild(h)
  root = createRoot(h)
  await act(async () =>
    root!.render(
      <MemoryRouter initialEntries={[duong]}>
        <App />
      </MemoryRouter>,
    ),
  )
}
const o = (id: string) => h.querySelector<HTMLAnchorElement>(`[data-muc="${id}"]`)!
const bam = (e: HTMLElement) => act(async () => e.click())

/** Bộ nhớ giả: Node 25 trở lên có sẵn localStorage rỗng, che mất localStorage của jsdom. */
class KhoGia {
  [khoa: string]: unknown
  getItem(k: string) {
    return Object.hasOwn(this, k) ? this[k] : null
  }
  setItem(k: string, v: string) {
    this[k] = String(v)
  }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', new KhoGia())
  sessionStorage.clear()
  window.scrollTo = () => {}
  HTMLCanvasElement.prototype.toBlob = (cb: BlobCallback) => cb(new Blob(['x']))
  URL.createObjectURL = () => 'blob:x'
  URL.revokeObjectURL = () => {}
})
afterEach(() => {
  act(() => root?.unmount())
  root = null
  vi.unstubAllGlobals()
})

describe('bảng chọn 6 mục ở trang đầu', () => {
  it('khách mới: đủ 6 mục, chỉ mục đầu có nhãn Bắt đầu ở đây, chưa mục nào ghi Đã thử', async () => {
    await ve('/')
    expect([...h.querySelectorAll('[data-muc]')].map((a) => a.getAttribute('href'))).toEqual([
      '/nam-sinh',
      '/lam-thiep',
      '/sticker',
      '/rut-loc',
      '/xong-dat',
      '/lich-tet',
    ])
    expect(h.textContent).toContain('Có 6 mục')
    expect([...h.querySelectorAll('.vt-nhan')].map((e) => e.textContent)).toEqual(['Bắt đầu ở đây'])
    expect(o('xem-tuoi').textContent).toContain('Bắt đầu ở đây')
    expect(h.textContent).not.toContain('Đã thử')
  })

  it('xem tuổi xong về trang đầu: mục đó ghi Đã thử, mục kế có nhãn Thử tiếp, các mục theo tuổi mở sẵn đúng con giáp', async () => {
    await ve('/ket-qua?nam=1987&gioi=nu&truocTet=0&amLich=1')
    expect(h.querySelector('.ht h2')?.textContent).toBe('Bạn đã thử 1 trong 6 mục')
    expect(h.querySelector('.ht-tiep')?.getAttribute('href')).toBe('/lam-thiep')
    await bam(h.querySelector<HTMLElement>('.header-logo')!)
    expect(o('xem-tuoi').textContent).toContain('Đã thử')
    expect(o('lam-thiep').textContent).toContain('Thử tiếp')
    expect(o('sticker').getAttribute('href')).toBe('/sticker?giap=mao')
    expect(o('lich-tet').getAttribute('href')).toBe('/lich-tet?giap=mao')
  })

  it('máy chỉ nhớ tên mục và con giáp: không năm sinh, giới tính', async () => {
    await ve('/ket-qua?nam=1987&gioi=nu&truocTet=0&amLich=1')
    expect({ ...localStorage }).toEqual({ [KEY_DA_THU]: '["xem-tuoi"]' })
    expect(sessionStorage.length).toBe(1)
    expect(sessionStorage.getItem(KEY_GIAP)).toBe('mao')
  })

  it('đã thử đủ 6: không còn nhãn Thử tiếp; hôm nay chưa rút lộc thì ô Rút lộc ghi Có lộc mới', async () => {
    for (const m of CAC_MUC) ghiDaThu(m.id)
    await ve('/')
    expect(h.textContent).toContain('Bạn đã thử hết 6 mục')
    expect([...h.querySelectorAll('.vt-nhan')].map((e) => e.textContent)).toEqual(['Có lộc mới'])
    expect(o('rut-loc').textContent).toContain('Có lộc mới')
  })
})

describe('gợi ý cuối trang', () => {
  it('mọi trang tính năng có gợi ý mục tiếp và nút Xem cả 6 mục; không gợi ý chính trang đang đứng', async () => {
    for (const [duong, id] of [
      ['/sticker', 'sticker'],
      ['/sticker?giap=mao', 'sticker'],
      ['/xong-dat', 'xong-dat'],
      ['/xong-dat?giap=than', 'xong-dat'],
      ['/lich-tet?giap=mao', 'lich-tet'],
      ['/rut-loc', 'rut-loc'],
      ['/xem-them?nam=1987&truocTet=0', 'xem-tuoi'],
      ['/anh-tuoi?nam=1987&truocTet=0', 'xem-tuoi'],
    ]) {
      vi.stubGlobal('localStorage', new KhoGia())
      // các mục khác đã thử hết, còn đúng mục đang đứng và Lịch Tết hoặc Xông đất
      const con = id === 'xong-dat' ? 'lich-tet' : 'xong-dat'
      for (const m of CAC_MUC) if (m.id !== id && m.id !== con) ghiDaThu(m.id)
      await ve(duong)
      expect(h.querySelectorAll('.ht'), duong).toHaveLength(1)
      expect(h.querySelector('.ht-tiep')?.getAttribute('href'), duong).toMatch(new RegExp(`^/${con}`))
      expect([...h.querySelectorAll('.ht a')].at(-1)?.getAttribute('href')).toBe('/')
    }
  })

  it('mới vào chưa chọn gì thì chưa tính là đã thử', async () => {
    for (const d of ['/sticker', '/xong-dat', '/lich-tet', '/rut-loc', '/nam-sinh', '/ket-qua?nam=abc']) await ve(d)
    expect(mucDaThu()).toEqual([])
    expect(mucTiepTheo([])?.id).toBe('xem-tuoi')
  })

  it('bộ nhớ trình duyệt bị chặn hoặc hỏng: web vẫn chạy', async () => {
    localStorage.setItem(KEY_DA_THU, '{hỏng')
    await ve('/')
    expect(h.querySelectorAll('[data-muc]')).toHaveLength(6)
    const chan = () => {
      throw new Error('chặn')
    }
    vi.stubGlobal('localStorage', { getItem: chan, setItem: chan })
    vi.stubGlobal('sessionStorage', { getItem: chan, setItem: chan, clear() {} })
    await ve('/lich-tet?giap=mao')
    expect(h.querySelector('.ht h2')?.textContent).toMatch(/Bạn đã thử \d trong 6 mục/)
  })
})

describe('đường về và đường quay lại web', () => {
  it('góc phải mọi trang trong có chữ Trang đầu', async () => {
    for (const d of ['/sticker', '/ket-qua?nam=1987&truocTet=0', '/lam-thiep']) {
      await ve(d)
      expect(h.querySelector('.header-logo')?.textContent).toBe('Trang đầu')
    }
  })

  it('Gửi link web: máy có bảng chia sẻ thì mở bảng; không có thì sao chép link, chỉ kèm nguồn link_web', async () => {
    const chep = vi.fn(async () => {})
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: chep } })
    await ve('/')
    const nut = () => [...h.querySelectorAll('button')].find((b) => b.textContent === 'Gửi link web')!
    await bam(nut())
    expect(chep).toHaveBeenCalledTimes(1)
    expect(String((chep.mock.calls as unknown[][])[0][0])).toMatch(
      /\/\?utm_source=link_web&utm_medium=share&utm_campaign=tet2027$/,
    )
    expect(h.querySelector('[role="status"]')?.textContent).toContain('Đã sao chép link')
    const share = vi.fn(async () => {})
    Object.defineProperty(navigator, 'share', { configurable: true, value: share })
    await bam(nut())
    expect(share).toHaveBeenCalledTimes(1)
    delete (navigator as { share?: unknown }).share
  })
})
