/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { readFileSync } from 'node:fs'
import { demNguocTet, ngayTheoGioVietNam } from '../src/lib/dem-nguoc-tet'
import { tetSolarDate } from '../src/lib/amlich'
import { DemNguocTetChip } from '../src/components/DemNguocTet'
import { ManChao } from '../src/screens/ManChao'
import { MoThiep, SO_HAT_TOI_DA, taoHatPhaoHoa, THOI_GIAN_MO_THIEP_MS } from '../src/components/MoThiep'
import { ManGuiThiep } from '../src/screens/ManGuiThiep'
import { saveThiepDraft, type ThiepDraft } from '../src/thiep/thiep-state'
import {
  danhTinhThiep,
  ghiNhoDaMo,
  KEY_DA_MO_THIEP,
  KEY_MO_THIEP,
  nenMoThiep,
} from '../src/thiep/mo-thiep'
import { tuongPhan } from '../src/thiep/mau-nhan'

vi.mock('../src/thiep/veThiep', () => ({
  veThiep: async (canvas: HTMLCanvasElement, input: { kho: 'story' | 'feed' }) => {
    canvas.width = 1080
    canvas.height = input.kho === 'feed' ? 1350 : 1920
  },
  canvasToJpegBlob: async () => new Blob(['jpeg'], { type: 'image/jpeg' }),
  canvasToJpegDataUrl: () => 'data:image/jpeg;base64,xx',
}))
vi.mock('../src/components/ConGiapView', () => ({ ConGiapView: () => null }))

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | null = null
let host: HTMLDivElement | null = null
const goc = window.matchMedia

function giamChuyenDong(bat: boolean) {
  window.matchMedia = ((q: string) => ({
    matches: bat && q.includes('prefers-reduced-motion'),
    media: q,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

const DRAFT: ThiepDraft = {
  mau: 'bao-li-xi',
  kho: 'story',
  rigId: 'ngo',
  gui: 'Mẹ yêu',
  tu: 'Phúc',
  loiChuc: 'Lời tự viết riêng cho mẹ năm nay.',
}

beforeEach(() => {
  sessionStorage.clear()
  giamChuyenDong(false)
  Object.defineProperty(URL, 'createObjectURL', { configurable: true, writable: true, value: () => 'blob:t' })
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, writable: true, value: () => undefined })
})
afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
  window.matchMedia = goc
  vi.useRealTimers()
})

async function dung(node: React.ReactNode) {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => {
    root!.render(node)
  })
  return host
}

const trang = (path = '/gui-thiep') =>
  dung(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<ManChao />} />
        <Route path="/gui-thiep" element={<ManGuiThiep />} />
      </Routes>
    </MemoryRouter>,
  )

describe('đếm ngược Tết (giờ Việt Nam)', () => {
  it('mùng 1 Tết Đinh Mùi là 6/2/2027 theo lịch âm', () => {
    expect(tetSolarDate(2027)).toEqual({ day: 6, month: 2, year: 2027 })
  })

  it('21/12/2026 → 47 ngày; 5/2/2027 → 1 ngày; 6/2/2027 → Năm mới', () => {
    const a = demNguocTet(new Date('2026-12-21T05:00:00Z'))
    expect(a.conNgay).toBe(47)
    expect(a.chu).toBe('Còn 47 ngày đến Tết Đinh Mùi')
    const b = demNguocTet(new Date('2027-02-05T05:00:00Z'))
    expect(b.conNgay).toBe(1)
    expect(b.chu).toBe('Còn 1 ngày đến Tết Đinh Mùi')
    const c = demNguocTet(new Date('2027-02-06T05:00:00Z'))
    expect(c.chu).toBe('Năm mới Đinh Mùi 2027')
    expect(demNguocTet(new Date('2027-03-01T05:00:00Z')).chu).toBe('Năm mới Đinh Mùi 2027')
  })

  it('tính theo giờ Việt Nam, không theo múi giờ máy', () => {
    // 16:59 UTC = 23:59 VN cùng ngày 21/12; 17:01 UTC = 00:01 VN ngày 22/12
    expect(ngayTheoGioVietNam(new Date('2026-12-21T16:59:00Z'))).toEqual({ year: 2026, month: 12, day: 21 })
    expect(ngayTheoGioVietNam(new Date('2026-12-21T17:01:00Z'))).toEqual({ year: 2026, month: 12, day: 22 })
    expect(demNguocTet(new Date('2026-12-21T16:59:00Z')).conNgay).toBe(47)
    expect(demNguocTet(new Date('2026-12-21T17:01:00Z')).conNgay).toBe(46)
    // 17:30 UTC ngày 5/2 = 00:30 VN ngày 6/2 → đã là Tết
    expect(demNguocTet(new Date('2027-02-05T17:30:00Z')).chu).toBe('Năm mới Đinh Mùi 2027')
  })

  it('dòng đếm ngược nằm trên tiêu đề trang đầu, chữ vàng trên nền navy, bo tròn, chữ ≥ 19px đậm', async () => {
    const h = await dung(<DemNguocTetChip now={new Date('2026-12-21T05:00:00Z')} />)
    expect(h.textContent).toBe('Còn 47 ngày đến Tết Đinh Mùi')
    const trangDau = await trang('/')
    const chip = trangDau.querySelector('[data-vung="dem-nguoc"]')!
    const h1 = trangDau.querySelector('h1')!
    expect(chip.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(chip.textContent).toMatch(/^(Còn \d+ ngày đến Tết Đinh Mùi|Năm mới Đinh Mùi 2027)$/)
    const css = readFileSync('src/styles/global.css', 'utf8')
    const khoi = css.slice(css.indexOf('.dem-nguoc {'), css.indexOf('}', css.indexOf('.dem-nguoc {')))
    expect(khoi).toContain('background: var(--navy)')
    expect(khoi).toContain('color: var(--orange)')
    expect(khoi).toMatch(/border-radius: (\d+)px/)
    expect(khoi).toMatch(/font-size: (19|2\d)px/)
    expect(khoi).toContain('font-weight: 700')
    // vàng kênh #F5A332 trên navy #1F3A68: đạt mức chữ lớn AAA (≥ 4.5:1)
    expect(tuongPhan('#F5A332', '#1F3A68')).toBeGreaterThanOrEqual(4.5)
  })
})

describe('mở thiệp: quyết định chạy một lần cho mỗi thiệp', () => {
  it('không có cờ → không chạy; có cờ → chạy', () => {
    expect(nenMoThiep(DRAFT)).toBe(false)
    sessionStorage.setItem(KEY_MO_THIEP, '1')
    expect(nenMoThiep(DRAFT)).toBe(true)
    expect(nenMoThiep(null)).toBe(false)
  })

  it('sau khi mở, cùng thiệp bấm Xem thiệp lại hoặc đổi khổ/màu nhấn thì không chạy lại', () => {
    sessionStorage.setItem(KEY_MO_THIEP, '1')
    ghiNhoDaMo(DRAFT, true)
    expect(sessionStorage.getItem(KEY_MO_THIEP)).toBeNull()
    sessionStorage.setItem(KEY_MO_THIEP, '1')
    expect(nenMoThiep({ ...DRAFT, kho: 'feed' })).toBe(false)
    expect(nenMoThiep({ ...DRAFT, mau_nhan: { loai: 'ban-menh', mau: ['#D4A537', '#C9CED6', '#B87333'] } })).toBe(false)
    expect(danhTinhThiep({ ...DRAFT, kho: 'feed' })).toBe(danhTinhThiep(DRAFT))
  })

  it('thiệp khác (đổi tên, lời chúc, con giáp, mẫu) thì chạy lại', () => {
    sessionStorage.setItem(KEY_MO_THIEP, '1')
    ghiNhoDaMo(DRAFT, true)
    sessionStorage.setItem(KEY_MO_THIEP, '1')
    expect(nenMoThiep({ ...DRAFT, gui: 'Bố' })).toBe(true)
    expect(nenMoThiep({ ...DRAFT, loiChuc: 'Câu khác.' })).toBe(true)
    expect(nenMoThiep({ ...DRAFT, rigId: 'mui' })).toBe(true)
    expect(nenMoThiep({ ...DRAFT, mau: 'tem-thu' })).toBe(true)
  })

  it('giảm chuyển động → không bao giờ chạy', () => {
    giamChuyenDong(true)
    sessionStorage.setItem(KEY_MO_THIEP, '1')
    expect(nenMoThiep(DRAFT)).toBe(false)
  })

  it('không ghi dấu "đã mở" nếu hiệu ứng không chạy', () => {
    sessionStorage.setItem(KEY_MO_THIEP, '1')
    ghiNhoDaMo(DRAFT, false)
    expect(sessionStorage.getItem(KEY_DA_MO_THIEP)).toBeNull()
  })
})

describe('mở thiệp: hiệu ứng', () => {
  it('pháo hoa tối đa 40 hạt, dù yêu cầu bao nhiêu', () => {
    expect(SO_HAT_TOI_DA).toBe(40)
    const tam = [{ x: 10, y: 10 }, { x: 50, y: 20 }, { x: 90, y: 5 }]
    expect(taoHatPhaoHoa(tam).length).toBeLessThanOrEqual(40)
    expect(taoHatPhaoHoa(tam, 500).length).toBeLessThanOrEqual(40)
    expect(taoHatPhaoHoa(tam, 12).length).toBe(12)
  })

  it('tổng thời gian ~1,2 giây; chạm để bỏ qua; Esc cũng bỏ qua', async () => {
    expect(THOI_GIAN_MO_THIEP_MS).toBe(1200)
    vi.useFakeTimers()
    const xong = vi.fn()
    const dich = { current: document.createElement('div') }
    const h = await dung(<MoThiep anhUrl={null} kho="story" dich={dich} onXong={xong} />)
    const lop = h.querySelector('[data-vung="mo-thiep"]') as HTMLElement
    expect(lop.getAttribute('role')).toBe('button')
    expect(h.textContent).toContain('Chạm để bỏ qua')
    await act(async () => {
      vi.advanceTimersByTime(1100)
    })
    expect(xong).not.toHaveBeenCalled()
    await act(async () => {
      vi.advanceTimersByTime(150)
    })
    expect(xong).toHaveBeenCalledTimes(1)

    xong.mockClear()
    await act(async () => {
      lop.click()
    })
    expect(xong).toHaveBeenCalledTimes(1)
    xong.mockClear()
    await act(async () => {
      lop.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(xong).toHaveBeenCalledTimes(1)
  })

  it('vào trang gửi sau Xem thiệp: có lớp mở thiệp, hết 1,2s thì gỡ, đổi khổ không chạy lại', async () => {
    saveThiepDraft(DRAFT)
    sessionStorage.setItem(KEY_MO_THIEP, '1')
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const h = await trang()
    expect(h.querySelector('[data-vung="mo-thiep"]')).toBeTruthy()
    expect(sessionStorage.getItem(KEY_MO_THIEP)).toBeNull()
    await act(async () => {
      vi.advanceTimersByTime(1300)
    })
    expect(h.querySelector('[data-vung="mo-thiep"]')).toBeNull()
    const vuong = [...h.querySelectorAll('button')].find((b) => b.textContent === 'Vuông (Facebook)')!
    await act(async () => {
      vuong.click()
    })
    expect(h.querySelector('[data-vung="mo-thiep"]')).toBeNull()
  })

  it('giảm chuyển động: không dựng lớp mở thiệp, thiệp hiện thẳng', async () => {
    giamChuyenDong(true)
    saveThiepDraft(DRAFT)
    sessionStorage.setItem(KEY_MO_THIEP, '1')
    const h = await trang()
    expect(h.querySelector('[data-vung="mo-thiep"]')).toBeNull()
    expect(h.textContent).toContain('Gửi thiệp')
  })

  it('vào /gui-thiep không qua Xem thiệp (tải lại trang) thì không chạy', async () => {
    saveThiepDraft(DRAFT)
    const h = await trang()
    expect(h.querySelector('[data-vung="mo-thiep"]')).toBeNull()
  })
})

describe('sang trọng: CSS', () => {
  const css = readFileSync('src/styles/global.css', 'utf8')

  it('vân giấy: SVG nhiễu, độ đậm ≤ 0.05, nền kem', () => {
    const khoi = css.slice(css.indexOf('.card {\n  background-color'))
    expect(khoi.slice(0, 40)).toContain('var(--cream)')
    const m = decodeURIComponent(khoi.match(/url\("data:image\/svg\+xml,([^"]+)"\)/)![1])
    expect(m).toContain('feTurbulence')
    const op = Number(m.match(/rect[^>]*opacity='([\d.]+)'/)![1])
    expect(op).toBeLessThanOrEqual(0.05)
  })

  it('ánh nhũ: mask gradient chéo, 3 giây quét, lặp chậm, tắt khi giảm chuyển động', () => {
    const nhu = css.slice(css.indexOf('.nhu::after'), css.indexOf('@keyframes nhu-chay'))
    expect(nhu).toContain('mask-image: linear-gradient(115deg')
    expect(nhu).toContain('pointer-events: none')
    const dur = Number(nhu.match(/animation: nhu-chay (\d+)s/)![1])
    const buoc = Number(css.slice(css.indexOf('@keyframes nhu-chay')).match(/(\d+)%,/)![1])
    expect((dur * buoc) / 100).toBeCloseTo(3, 0) // quét ~3 giây rồi nghỉ
    expect(dur).toBeGreaterThanOrEqual(6)
    const rm = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'))
    expect(rm).toContain('.nhu::after')
    expect(rm).toContain('display: none')
    expect(rm).toContain('.mt-lop')
  })

  it('nút chính: bóng mềm, nảy scale(0.98) khi bấm', () => {
    expect(css).toContain('.btn-primary:active {\n  transform: scale(0.98);')
    expect(css).toMatch(/\.btn-primary \{\n  box-shadow: 0 6px 14px/)
    expect(css).toContain('cubic-bezier(0.34, 1.56, 0.64, 1)')
  })

  it('ánh nhũ chỉ ở khung xem trước, không vẽ vào ảnh tải về', () => {
    const ve = readFileSync('src/thiep/veThiep.ts', 'utf8')
    expect(ve).not.toMatch(/nhu|shimmer|mask/i)
    const gui = readFileSync('src/screens/ManGuiThiep.tsx', 'utf8')
    expect(gui).toContain('<NhuAnh')
    // ảnh tải về lấy từ canvas (taiRef href = previewUrl), không từ DOM
    expect(gui).toContain('canvasToJpegBlob(canvas')
  })
})
