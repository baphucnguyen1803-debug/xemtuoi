/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { LIEN_KET } from '../src/config/lien-ket'
import { ManChao } from '../src/screens/ManChao'
import { ManNamSinh } from '../src/screens/ManNamSinh'
import { ManNamSinhThang } from '../src/screens/ManNamSinhThang'
import { ManKetQua } from '../src/screens/ManKetQua'
import { ManXemThem } from '../src/screens/ManXemThem'
import { ManLamThiep } from '../src/screens/ManLamThiep'
import { ManGuiThiep } from '../src/screens/ManGuiThiep'
import { CachTinhPage } from '../src/pages/CachTinhPage'
import { saveThiepDraft } from '../src/thiep/thiep-state'
import { urlChiaSeThiep } from '../src/lib/chia-se'

const thuTu: string[] = []

vi.mock('../src/thiep/veThiep', () => ({
  veThiep: async (canvas: HTMLCanvasElement) => {
    canvas.width = 1080
    canvas.height = 1920
  },
  canvasToJpegBlob: async () => {
    thuTu.push('blob')
    return new Blob(['jpeg'], { type: 'image/jpeg' })
  },
  canvasToJpegDataUrl: () => 'data:image/jpeg;base64,xx',
}))

vi.mock('../src/components/ConGiapView', () => ({
  ConGiapView: () => null,
}))

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const UA_ANDROID =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
const UA_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'

let root: Root | null = null
let host: HTMLDivElement | null = null

function datUa(ua: string) {
  Object.defineProperty(navigator, 'userAgent', { configurable: true, get: () => ua })
}

function ganDraft() {
  saveThiepDraft({
    mau: 'bao-li-xi',
    rigId: 'ngo',
    gui: 'Mẹ yêu',
    tu: 'Phúc',
    loiChuc: 'Lời tự viết riêng cho mẹ năm nay.',
  })
}

async function ve(path: string) {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => {
    root!.render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<ManChao />} />
          <Route path="/nam-sinh" element={<ManNamSinh />} />
          <Route path="/nam-sinh/thang" element={<ManNamSinhThang />} />
          <Route path="/ket-qua" element={<ManKetQua />} />
          <Route path="/xem-them" element={<ManXemThem />} />
          <Route path="/lam-thiep" element={<ManLamThiep />} />
          <Route path="/gui-thiep" element={<ManGuiThiep />} />
          <Route path="/cach-tinh" element={<CachTinhPage />} />
        </Routes>
      </MemoryRouter>,
    )
  })
}

async function choNut(nhan: string) {
  for (let i = 0; i < 30; i++) {
    const nut = [...document.querySelectorAll('button')].find((b) => b.textContent === nhan)
    if (nut && !nut.disabled) return nut
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10))
    })
  }
  throw new Error(`Không thấy nút sẵn sàng: ${nhan}`)
}

beforeEach(() => {
  thuTu.length = 0
  sessionStorage.clear()
  datUa(UA_ANDROID)
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    writable: true,
    value: () => 'blob:thiep-test',
  })
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    writable: true,
    value: () => undefined,
  })
  ganDraft()
})

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
  LIEN_KET.playlist12ConGiap = ''
  vi.unstubAllGlobals()
})

describe('gửi thiệp và link kênh', () => {
  it('Gửi thiệp gọi share trước mọi await khác', async () => {
    const share = vi.fn(async () => {
      thuTu.push('share')
    })
    Object.defineProperty(navigator, 'share', { configurable: true, value: share })
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true })
    await ve('/gui-thiep')
    const nut = await choNut('Gửi thiệp')
    thuTu.length = 0
    await act(async () => {
      nut.click()
    })
    expect(share).toHaveBeenCalledTimes(1)
    expect(thuTu[0]).toBe('share')
    expect(thuTu).not.toContain('blob')
    const file = share.mock.calls[0]?.[0]?.files?.[0] as File
    expect(file.name).toBe('thiep-tet-2027.jpg')
  })

  it('Tải ảnh về trên Android tải file, không mở share', async () => {
    const share = vi.fn(async () => undefined)
    Object.defineProperty(navigator, 'share', { configurable: true, value: share })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
    await ve('/gui-thiep')
    const nut = await choNut('Tải ảnh về')
    await act(async () => {
      nut.click()
    })
    expect(share).not.toHaveBeenCalled()
    expect(click).toHaveBeenCalled()
    const anchor = document.querySelector('a[download="thiep-tet-2027.jpg"]')
    expect(anchor?.getAttribute('href')).toBe('blob:thiep-test')
    click.mockRestore()
  })

  it('Tải ảnh về trên iPhone Safari mở share sheet', async () => {
    datUa(UA_IPHONE)
    const share = vi.fn(async () => undefined)
    Object.defineProperty(navigator, 'share', { configurable: true, value: share })
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
    await ve('/gui-thiep')
    const nut = await choNut('Tải ảnh về')
    await act(async () => {
      nut.click()
    })
    expect(share).toHaveBeenCalledTimes(1)
    expect(click).not.toHaveBeenCalled()
    click.mockRestore()
  })

  it('fanpage mở tab mới và không trang nào có href="#"', async () => {
    await ve('/gui-thiep')
    const fanpage = document.querySelector(`a[href="${LIEN_KET.fanpage}"]`)
    expect(fanpage).not.toBeNull()
    expect(fanpage?.getAttribute('target')).toBe('_blank')
    expect(fanpage?.getAttribute('rel')).toContain('noopener')

    const trang = ['/', '/nam-sinh', '/nam-sinh/thang', '/ket-qua', '/xem-them', '/lam-thiep', '/gui-thiep', '/cach-tinh']
    for (const path of trang) {
      act(() => root?.unmount())
      host?.remove()
      await ve(path)
      const xau = [...document.querySelectorAll('a')].filter((a) => a.getAttribute('href') === '#')
      expect(xau, path).toEqual([])
    }
  })

  it('playlist rỗng thì không có nút; có link thì hiện nút', async () => {
    await ve('/gui-thiep')
    expect(document.body.textContent).not.toContain('Xem clip 12 con giáp')
    act(() => root?.unmount())
    host?.remove()
    LIEN_KET.playlist12ConGiap = 'https://www.youtube.com/playlist?list=PLtest'
    await ve('/gui-thiep')
    const nut = [...document.querySelectorAll('a')].find((a) => a.textContent === 'Xem clip 12 con giáp')
    expect(nut?.getAttribute('href')).toBe('https://www.youtube.com/playlist?list=PLtest')
  })

  it('Làm thêm thiệp xoá ô Gửi và giữ ô Từ', async () => {
    await ve('/gui-thiep')
    const nut = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Làm thêm thiệp cho người khác')
    expect(nut).toBeTruthy()
    await act(async () => {
      nut!.click()
    })
    const gui = document.querySelector('#gui') as HTMLInputElement | null
    const tu = document.querySelector('#tu') as HTMLInputElement | null
    expect(gui?.value).toBe('')
    expect(tu?.value).toBe('Phúc')
    expect(document.body.textContent).toContain('Thiệp mới — nhập tên người nhận')
  })

  it('canShare file false thì tải ảnh, không hiện lỗi tiếng Anh', async () => {
    const share = vi.fn(async () => {
      throw new Error('files not supported')
    })
    Object.defineProperty(navigator, 'share', { configurable: true, value: share })
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
    await ve('/gui-thiep')
    const nut = await choNut('Gửi thiệp')
    await act(async () => {
      nut.click()
    })
    expect(share).not.toHaveBeenCalled()
    expect(click).toHaveBeenCalled()
    expect(document.body.textContent).toContain('Đã tải ảnh, gửi qua Zalo/Messenger nhé')
    expect(document.body.textContent).not.toContain('files not supported')
    click.mockRestore()
  })

  it('trang gửi chỉ còn khổ dọc 1080×1920, không có nút đổi khổ; bản nháp cũ khổ Vuông vẫn ra ảnh dọc', async () => {
    sessionStorage.setItem(
      'xemtuoi-thiep-draft',
      JSON.stringify({ mau: 'bao-li-xi', kho: 'feed', rigId: 'ngo', gui: 'Mẹ yêu', tu: 'Phúc', loiChuc: 'Chúc mẹ.' }),
    )
    await ve('/gui-thiep')
    await choNut('Gửi thiệp')
    const canvas = document.querySelector('canvas') as HTMLCanvasElement
    expect(canvas.width).toBe(1080)
    expect(canvas.height).toBe(1920)
    const chu = [...document.querySelectorAll('button')].map((b) => b.textContent)
    expect(chu).not.toContain('Vuông (Facebook)')
    expect(chu).not.toContain('Dọc (Zalo, story)')
    expect(document.body.textContent).not.toContain('Vuông')
  })

  it('trong trình duyệt Zalo/Facebook: ảnh to + nút "Tải ảnh về" + dòng nhắc nhấn giữ ảnh; không có "Mở bằng trình duyệt"', async () => {
    datUa(`${UA_ANDROID} Zalo/12.0 FBAN/FB4A`)
    await ve('/gui-thiep')
    await choNut('Tải ảnh về')
    const t = document.body.textContent ?? ''
    expect(t).not.toContain('Mở bằng trình duyệt')
    expect(t).not.toContain('⋯')
    expect(t).toContain('Nếu không tải được: nhấn giữ ảnh → Lưu ảnh')
    expect(document.querySelector('img[alt="Ảnh thiệp Tết xem trước"]')).toBeTruthy()
    const chu = [...document.querySelectorAll('button')].map((b) => b.textContent)
    expect(chu).not.toContain('Gửi thiệp')
    expect(document.querySelector('svg[role="img"]')).toBeNull()
    expect(chu.filter((c) => c === 'Tải ảnh về')).toHaveLength(1)
  })

  it('ngoài Zalo/Facebook không hiện dòng nhắc nhấn giữ ảnh', async () => {
    await ve('/gui-thiep')
    await choNut('Gửi thiệp')
    expect(document.body.textContent).not.toContain('Nếu không tải được')
  })

  it('sao chép link giữ UTM và chữ trên trang thì không', async () => {
    const writeText = vi.fn(async () => undefined)
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    await ve('/gui-thiep')
    expect(document.body.textContent).not.toContain('utm_')
    const nut = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Sao chép link mời làm thiệp')
    await act(async () => {
      nut!.click()
    })
    expect(writeText).toHaveBeenCalledWith(urlChiaSeThiep())
    expect(document.body.textContent).toContain('Đã sao chép')
  })
})
