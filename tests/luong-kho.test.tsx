/** @vitest-environment jsdom */
/** Các tình huống khó: lùi trang, để web mở qua đêm, rớt mạng, trình duyệt chặn bộ nhớ. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { ghiDaThu } from '../src/lib/hanh-trinh'
import { rutLoc } from '../src/vui-tet/loc'

const mang = vi.hoisted(() => ({ rot: false }))
const LOI = 'Không tải được hình. Bạn kiểm tra mạng rồi thử lại nhé.'
const ve_ = vi.hoisted(() => async () => {
  if (mang.rot) throw new Error('Không tải được hình. Bạn kiểm tra mạng rồi thử lại nhé.')
})
vi.mock('../src/components/ConGiapView', () => ({ ConGiapView: () => null }))
vi.mock('../src/vui-tet/ve', async (goc) => ({
  ...(await goc<typeof import('../src/vui-tet/ve')>()),
  veSticker: ve_,
  veLoc: ve_,
}))
vi.mock('../src/anh-tuoi/veAnhTuoi', async (goc) => ({
  ...(await goc<typeof import('../src/anh-tuoi/veAnhTuoi')>()),
  veAnhTuoi: ve_,
}))
vi.mock('../src/thiep/veThiep', () => ({
  veThiep: ve_,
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
const chan = () => {
  throw new DOMException('denied', 'SecurityError')
}

let root: Root | null = null
let h: HTMLDivElement
const cho = (ms = 30) => act(async () => new Promise((r) => setTimeout(r, ms)))
async function ve(duong: string) {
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
  await cho()
}
const nut = (chu: string) =>
  [...h.querySelectorAll<HTMLElement>('main a, main button')].find((e) => e.textContent!.trim() === chu)
async function bam(chu: string) {
  await act(async () => nut(chu)!.click())
  await cho()
}
async function go(id: string, chu: string) {
  const o = h.querySelector<HTMLInputElement>(`#${id}`)!
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(o, chu)
    o.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

beforeEach(() => {
  mang.rot = false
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
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('lùi trang', () => {
  it('làm thiệp → gửi thiệp → Quay lại → Quay lại: về trang đầu, không vòng lại trang gửi; làm thêm thiệp cũng vậy', async () => {
    await ve('/')
    await act(async () => h.querySelector<HTMLElement>('[data-muc="lam-thiep"]')!.click())
    await go('gui', 'Bố mẹ')
    await bam('Xem thiệp')
    expect(location.pathname).toBe('/gui-thiep')
    await bam('Làm thêm thiệp cho người khác')
    expect(location.pathname).toBe('/lam-thiep')
    expect(h.querySelector<HTMLInputElement>('#gui')!.value).toBe('')
    await go('gui', 'Cô Lan')
    await bam('Xem thiệp')
    await bam('Quay lại')
    expect(location.pathname).toBe('/lam-thiep')
    expect(h.querySelector<HTMLInputElement>('#gui')!.value).toBe('Cô Lan')
    await bam('Quay lại')
    expect(location.pathname).toBe('/')
  })
})

describe('để web mở qua đêm', () => {
  it('mở lại tab hôm sau: rút lộc có bao mới, trang đầu đếm lại ngày và ghi Có lộc mới', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2027-01-20T21:00:00+07:00'))
    ghiDaThu('rut-loc')
    rutLoc()
    await ve('/rut-loc')
    expect(h.querySelector('h1')!.textContent).toBe('Lộc hôm nay của bạn')
    vi.setSystemTime(new Date('2027-01-21T08:00:00+07:00'))
    await act(async () => document.dispatchEvent(new Event('visibilitychange')))
    expect(h.querySelector('h1')!.textContent).toBe('Rút lộc Tết')

    rutLoc()
    await act(async () => h.querySelector<HTMLElement>('.header-logo')!.click())
    expect(h.textContent).toContain('Còn 16 ngày')
    expect(h.textContent).not.toContain('Có lộc mới')
    vi.setSystemTime(new Date('2027-01-22T08:00:00+07:00'))
    await act(async () => document.dispatchEvent(new Event('visibilitychange')))
    expect(h.textContent).toContain('Còn 15 ngày')
    expect(h.textContent).toContain('Có lộc mới')
  })
})

describe('rớt mạng lúc vẽ ảnh', () => {
  for (const duong of ['/sticker?giap=mao', '/rut-loc', '/anh-tuoi?nam=1987&thang3=1', '/lam-thiep', '/gui-thiep'])
    for (const cach of ['bấm Thử lại', 'tự vẽ khi có mạng lại'])
      it(`${duong}: báo lỗi dễ hiểu, ${cach}`, async () => {
        if (duong === '/rut-loc') rutLoc()
        if (duong === '/gui-thiep')
          sessionStorage.setItem(
            'xemtuoi-thiep-draft',
            JSON.stringify({ mau: 'bao-li-xi', rigId: 'ngo', gui: 'Mẹ', tu: 'Phúc', loiChuc: 'Chúc mẹ khoẻ.' }),
          )
        mang.rot = true
        await ve(duong)
        await cho(400)
        expect(h.querySelector('[role="alert"]')!.textContent).toContain(LOI)
        expect(nut('Thử lại')).toBeTruthy()
        mang.rot = false
        if (cach === 'bấm Thử lại') await bam('Thử lại')
        else await act(async () => void window.dispatchEvent(new Event('online')))
        await cho(400)
        expect(nut('Thử lại')).toBeUndefined()
        expect(h.querySelector('[role="alert"]')).toBeNull()
        if (duong !== '/lam-thiep') expect((nut('Tải ảnh về') as HTMLButtonElement).disabled).toBe(false)
      })
})

describe('trình duyệt chặn bộ nhớ', () => {
  it('vẫn làm và gửi được thiệp, không trắng trang', async () => {
    for (const k of ['localStorage', 'sessionStorage'])
      vi.stubGlobal(k, { getItem: chan, setItem: chan, removeItem: chan })
    await ve('/lam-thiep')
    await go('gui', 'Bố mẹ')
    await bam('Xem thiệp')
    expect(h.querySelector('h1')!.textContent).toBe('Gửi thiệp')
    expect((nut('Tải ảnh về') as HTMLButtonElement).disabled).toBe(false)
  })
})
