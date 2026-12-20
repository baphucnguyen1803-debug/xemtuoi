/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ManChao } from '../src/screens/ManChao'
import { ManLamThiep } from '../src/screens/ManLamThiep'
import { MAU_THIEP_V1 } from '../src/thiep/types'
import { saveThiepDraft } from '../src/thiep/thiep-state'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const { lanVe } = vi.hoisted(() => ({
  lanVe: [] as Array<{ gui: string; tu: string }>,
}))

vi.mock('../src/thiep/veThiep', () => ({
  veThiep: async (_canvas: unknown, input: { gui: string; tu: string }) => {
    lanVe.push(input)
  },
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
  lanVe.length = 0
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

  it('ô Gửi và Từ trống, có placeholder, thiệp xem trước dùng Bố mẹ', async () => {
    await ve('/lam-thiep')
    const gui = document.querySelector('#gui') as HTMLInputElement
    const tu = document.querySelector('#tu') as HTMLInputElement
    expect(gui.value).toBe('')
    expect(tu.value).toBe('')
    expect(gui.placeholder).toBe('VD: Bố mẹ')
    expect(tu.placeholder).toBe('VD: Phúc')
    for (let i = 0; i < 40 && lanVe.length === 0; i++) {
      await act(async () => {
        await new Promise((r) => setTimeout(r, 20))
      })
    }
    expect(lanVe.at(-1)?.gui).toBe('Bố mẹ')
    expect(lanVe.at(-1)?.tu).toBe('')
  })

  it('ô có chữ từ draft thì focus chọn hết', async () => {
    saveThiepDraft({
      mau: 'troi-xanh-mai-vang',
      kho: 'story',
      rigId: 'mui',
      gui: 'Mẹ yêu',
      tu: 'Phúc',
      loiChuc: '',
    })
    await ve('/lam-thiep')
    const gui = document.querySelector('#gui') as HTMLInputElement
    const tu = document.querySelector('#tu') as HTMLInputElement
    expect(gui.value).toBe('Mẹ yêu')
    expect(tu.value).toBe('Phúc')
    await act(async () => {
      gui.focus()
    })
    expect(gui.selectionStart).toBe(0)
    expect(gui.selectionEnd).toBe(gui.value.length)
    await act(async () => {
      tu.focus()
    })
    expect(tu.selectionStart).toBe(0)
    expect(tu.selectionEnd).toBe(tu.value.length)
  })
})

function goTen(el: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  setter?.call(el, value)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}

async function choNhom() {
  await act(async () => {
    await new Promise((r) => setTimeout(r, 450))
  })
}

function nhomDangChon() {
  return [...document.querySelectorAll('button[aria-pressed="true"]')]
    .map((b) => b.textContent)
    .find((t) =>
      ['Ông bà, bố mẹ', 'Vợ chồng, người yêu', 'Anh chị em, bạn bè', 'Sếp, đồng nghiệp', 'Khách hàng, đối tác', 'Con cháu'].includes(
        t ?? '',
      ),
    )
}

describe('tự chọn nhóm lời chúc', () => {
  it('gõ tên thì chọn đúng nhóm sau 400ms', async () => {
    const mau = [
      ['Sếp', 'Sếp, đồng nghiệp'],
      ['Bố mẹ', 'Ông bà, bố mẹ'],
      ['Em yêu', 'Vợ chồng, người yêu'],
      ['Cháu Bin', 'Con cháu'],
    ] as const
    for (const [ten, nhom] of mau) {
      act(() => root?.unmount())
      host?.remove()
      sessionStorage.clear()
      await ve('/lam-thiep')
      const gui = document.querySelector('#gui') as HTMLInputElement
      await act(async () => {
        goTen(gui, ten)
      })
      await choNhom()
      expect(nhomDangChon(), ten).toBe(nhom)
    }
  })

  it('đã chọn nhóm tay thì gõ tên không đổi nhóm', async () => {
    await ve('/lam-thiep')
    const nut = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Con cháu')
    await act(async () => {
      nut!.click()
    })
    const gui = document.querySelector('#gui') as HTMLInputElement
    await act(async () => {
      goTen(gui, 'Sếp')
    })
    await choNhom()
    expect(nhomDangChon()).toBe('Con cháu')
  })
})
