/** @vitest-environment jsdom */
/** Nút kêu gọi: một nút chính mỗi trang, nút cam mở kênh ở mọi trang có kết quả, gửi link trang đang xem. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { LIEN_KET } from '../src/config/lien-ket'
import * as ga from '../src/lib/ga'
import { rutLoc } from '../src/vui-tet/loc'

const xong = vi.hoisted(() => async () => {})
vi.mock('../src/components/ConGiapView', () => ({ ConGiapView: () => null }))
vi.mock('../src/vui-tet/ve', async (goc) => ({
  ...(await goc<typeof import('../src/vui-tet/ve')>()),
  veSticker: xong,
  veLoc: xong,
}))
vi.mock('../src/anh-tuoi/veAnhTuoi', async (goc) => ({
  ...(await goc<typeof import('../src/anh-tuoi/veAnhTuoi')>()),
  veAnhTuoi: xong,
}))
vi.mock('../src/thiep/veThiep', () => ({
  veThiep: xong,
  canvasToJpegBlob: async () => new Blob(['x'], { type: 'image/jpeg' }),
  canvasToJpegDataUrl: () => 'data:image/jpeg;base64,xx',
}))
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

/** Bộ nhớ giả: Node 25 trở lên có sẵn localStorage rỗng, che mất localStorage của jsdom. */
class KhoGia {
  private m = new Map<string, string>()
  getItem = (k: string) => this.m.get(k) ?? null
  setItem = (k: string, v: string) => void this.m.set(k, String(v))
  removeItem = (k: string) => void this.m.delete(k)
}
const UA = navigator.userAgent
const datUa = (ua: string) => Object.defineProperty(navigator, 'userAgent', { configurable: true, value: ua })

let root: Root | null = null
let h: HTMLDivElement
async function ve(duong: string) {
  if (duong === '/rut-loc') rutLoc()
  if (duong === '/gui-thiep')
    sessionStorage.setItem(
      'xemtuoi-thiep-draft',
      JSON.stringify({ mau: 'bao-li-xi', rigId: 'ngo', gui: 'Mẹ', tu: 'Phúc', loiChuc: 'Chúc mẹ khoẻ.' }),
    )
  window.history.replaceState(null, '', duong)
  h = document.createElement('div')
  document.body.appendChild(h)
  root = createRoot(h)
  await act(async () =>
    root!.render(
      <BrowserRouter>
        <App />
      </BrowserRouter>,
    ),
  )
  await act(async () => new Promise((r) => setTimeout(r, 400)))
}
const nut = (chu: string) => [...h.querySelectorAll<HTMLElement>('button, a')].find((e) => e.textContent === chu)

beforeEach(() => {
  vi.stubGlobal('localStorage', new KhoGia())
  vi.stubGlobal('sessionStorage', new KhoGia())
  window.scrollTo = () => {}
  HTMLCanvasElement.prototype.toBlob = (cb: BlobCallback) => cb(new Blob(['x']))
  URL.createObjectURL = () => 'blob:x'
  URL.revokeObjectURL = () => {}
})
afterEach(() => {
  act(() => root?.unmount())
  h?.remove()
  root = null
  datUa(UA)
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const TRANG: Array<[string, string]> = [
  ['/gui-thiep', 'Gửi thiệp'],
  ['/anh-tuoi?nam=1987&thang3=1', 'Gửi ảnh'],
  ['/sticker?giap=mao', 'Gửi sticker'],
  ['/rut-loc', 'Gửi lộc'],
  ['/xong-dat?giap=mao', 'Gửi cho người thân'],
  ['/lich-tet?giap=mao', 'Gửi cho người thân'],
]

describe('trang có kết quả', () => {
  it.each(TRANG)('%s: đúng một nút chính "%s", rồi nút cam mở fanpage đếm mo_fanpage', async (duong, chinh) => {
    const dem = vi.spyOn(ga, 'guiSuKien')
    await ve(duong)
    expect([...h.querySelectorAll('.btn-primary')].map((b) => b.textContent)).toEqual([chinh])
    const kenh = h.querySelectorAll<HTMLAnchorElement>('.btn-kenh')
    expect(kenh).toHaveLength(1)
    expect(kenh[0].getAttribute('href')).toBe(LIEN_KET.fanpage)
    dem.mockClear()
    await act(async () => kenh[0].click())
    expect(dem).toHaveBeenCalledWith('mo_fanpage')
  })

  it.each(TRANG.slice(0, 4))('%s trong Zalo: chỉ còn Tải ảnh về và lời nhắc nhấn giữ ảnh', async (duong, chinh) => {
    datUa('Mozilla/5.0 (Linux; Android 13) Chrome/120 Mobile Zalo android/12')
    await ve(duong)
    expect(nut(chinh)).toBeUndefined()
    expect([...h.querySelectorAll('.btn-primary')].map((b) => b.textContent)).toEqual(['Tải ảnh về'])
    expect(h.querySelector('.nhac-luu')?.textContent).toBe('Nếu không tải được: nhấn giữ ảnh → Lưu ảnh')
  })

  it('trong Zalo vẫn sao chép được link mời làm thiệp', async () => {
    datUa('Mozilla/5.0 (Linux; Android 13) Chrome/120 Mobile Zalo android/12')
    await ve('/gui-thiep')
    expect(nut('Sao chép link mời làm thiệp')).toBeTruthy()
  })
})

describe('gửi link trang đang xem', () => {
  it.each([
    ['xong-dat', 'xong_dat', 'gui_xong_dat'],
    ['lich-tet', 'lich_tet', 'gui_lich_tet'],
  ])('/%s: máy không có bảng chia sẻ thì sao chép link mở đúng con giáp', async (duong, nguon, suKien) => {
    const chep = vi.fn(async (_: string) => {})
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: chep } })
    const dem = vi.spyOn(ga, 'guiSuKien')
    await ve(`/${duong}?giap=mao`)
    await act(async () => nut('Gửi cho người thân')!.click())
    const u = new URL(chep.mock.calls[0][0])
    expect(u.pathname.endsWith(`/${duong}`)).toBe(true)
    expect(Object.fromEntries(u.searchParams)).toEqual({
      giap: 'mao',
      utm_source: nguon,
      utm_medium: 'share',
      utm_campaign: 'tet2027',
    })
    expect(dem).toHaveBeenCalledWith(suKien)
    expect(h.querySelector('[role="status"]')?.textContent).toContain('Đã sao chép link')
  })

  it('ảnh tuổi: Gửi ảnh đếm gui_anh_tuoi, Tải ảnh về đếm tai_anh_tuoi', async () => {
    const dem = vi.spyOn(ga, 'guiSuKien')
    await ve('/anh-tuoi?nam=1987&thang3=1')
    dem.mockClear()
    await act(async () => nut('Gửi ảnh')!.click())
    await act(async () => nut('Tải ảnh về')!.click())
    expect(dem.mock.calls.map((c) => c[0])).toEqual(['gui_anh_tuoi', 'tai_anh_tuoi'])
  })
})
