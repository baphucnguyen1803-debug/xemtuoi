/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ManChao } from '../src/screens/ManChao'
import { ManLamThiep } from '../src/screens/ManLamThiep'
import { MAU_THIEP_V1 } from '../src/thiep/types'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../src/thiep/veThiep', () => ({
  veThiep: async () => undefined,
  canvasToJpegBlob: async () => new Blob(['jpeg'], { type: 'image/jpeg' }),
  canvasToJpegDataUrl: () => 'data:image/jpeg;base64,xx',
}))

let root: Root | null = null
let host: HTMLDivElement | null = null

async function ve(path: string) {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => {
    root!.render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<ManChao />} />
          <Route path="/lam-thiep" element={<ManLamThiep />} />
          <Route path="/nam-sinh" element={<p>Năm sinh</p>} />
        </Routes>
      </MemoryRouter>,
    )
  })
}

beforeEach(() => {
  sessionStorage.clear()
})

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
})

describe('trang đầu và làm thiệp', () => {
  it('trang đầu có 3 ảnh thiệp mẫu và 2 nút đúng link', async () => {
    await ve('/')
    const anh = [...document.querySelectorAll('img')].filter((img) =>
      (img.getAttribute('src') ?? '').includes('/thiep-mau/'),
    )
    expect(anh).toHaveLength(3)
    expect(anh.map((img) => img.getAttribute('src'))).toEqual([
      '/thiep-mau/bao-li-xi-dan.jpg',
      '/thiep-mau/troi-xanh-mai-vang-mui.jpg',
      '/thiep-mau/tem-thu-hoi.jpg',
    ])
    const lam = [...document.querySelectorAll('a')].find((a) => a.textContent === 'Làm thiệp ngay')
    const xem = [...document.querySelectorAll('a')].find((a) => a.textContent === 'Xem tuổi 2027')
    expect(lam?.getAttribute('href')).toBe('/lam-thiep')
    expect(xem?.getAttribute('href')).toBe('/nam-sinh')
    expect(document.body.textContent).toContain('Miễn phí, không cần đăng ký, không lưu thông tin')
  })

  it('ô chọn mẫu dùng ảnh thu nhỏ, không phải ô màu', async () => {
    await ve('/lam-thiep')
    for (const mau of MAU_THIEP_V1) {
      const nut = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes(mau.ten))
      const img = nut?.querySelector('img')
      expect(img, mau.id).toBeTruthy()
      expect(img?.getAttribute('src')).toBe(`/thiep-mau/thumb-${mau.id}.webp`)
    }
    let xemTruoc: Element | null = null
    for (let i = 0; i < 30 && !xemTruoc; i++) {
      xemTruoc = document.querySelector('img[alt="Ảnh thiệp xem trước"]')
      if (!xemTruoc) {
        await act(async () => {
          await new Promise((r) => setTimeout(r, 20))
        })
      }
    }
    expect(xemTruoc).toBeTruthy()
  })
})
