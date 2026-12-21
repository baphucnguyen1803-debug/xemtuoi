/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ManLamThiep } from '../src/screens/ManLamThiep'
import { MAU_THIEP_V1 } from '../src/thiep/types'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const { lanVe } = vi.hoisted(() => ({ lanVe: [] as Array<{ mau?: string }> }))

vi.mock('../src/thiep/veThiep', () => ({
  veThiep: async (_canvas: unknown, input: { mau?: string }) => {
    lanVe.push(input)
  },
  canvasToJpegBlob: async () => new Blob(['jpeg'], { type: 'image/jpeg' }),
  canvasToJpegDataUrl: () => 'data:image/jpeg;base64,xx',
}))

let root: Root | null = null
let host: HTMLDivElement | null = null

beforeEach(async () => {
  sessionStorage.clear()
  lanVe.length = 0
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => {
    root!.render(
      <MemoryRouter initialEntries={['/lam-thiep']}>
        <Routes>
          <Route path="/lam-thiep" element={<ManLamThiep />} />
        </Routes>
      </MemoryRouter>,
    )
  })
})

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
})

const chip = () => [...document.querySelectorAll<HTMLButtonElement>('.lt-loc-nut')]
const o = () => [...document.querySelectorAll<HTMLButtonElement>('.lt-luoi-mau .lt-o')]
const ten = (b: Element) => b.querySelector('.lt-o-ten')?.textContent
const chipDangChon = () =>
  chip()
    .filter((b) => b.getAttribute('aria-pressed') === 'true')
    .map((b) => b.textContent)

async function cho(ms = 500) {
  await act(async () => {
    await new Promise((r) => setTimeout(r, ms))
  })
}

async function bam(b: HTMLElement) {
  await act(async () => {
    b.click()
  })
}

describe('tab Mẫu: lọc theo phong cách', () => {
  it('hơn 6 mẫu thì có hàng chip Tất cả · Truyền thống · Hiện đại · Sang trọng, mặc định Tất cả', () => {
    expect(MAU_THIEP_V1.length).toBeGreaterThan(6)
    expect(chip().map((b) => b.textContent)).toEqual(['Tất cả', 'Truyền thống', 'Hiện đại', 'Sang trọng'])
    expect(chipDangChon()).toEqual(['Tất cả'])
    expect(o()).toHaveLength(12)
  })

  it('mỗi chip chỉ hiện đúng các mẫu của phong cách đó', async () => {
    for (const [nhan, id] of [
      ['Truyền thống', 'truyen-thong'],
      ['Hiện đại', 'hien-dai'],
      ['Sang trọng', 'sang-trong'],
    ] as const) {
      await bam(chip().find((b) => b.textContent === nhan)!)
      const mong = MAU_THIEP_V1.filter((m) => m.phong_cach === id).map((m) => m.ten)
      expect(o().map(ten), nhan).toEqual(mong)
      expect(chipDangChon()).toEqual([nhan])
    }
    expect(
      await (async () => {
        await bam(chip()[0])
        return o().length
      })(),
    ).toBe(12)
  })

  it('đổi chip không làm mất mẫu đang chọn, kể cả khi mẫu đó bị ẩn', async () => {
    // mặc định: Trời xanh mai vàng (hiện đại)
    const dangChon = () => document.querySelector('.lt-loc-dang strong')?.textContent
    expect(dangChon()).toBe('Trời xanh mai vàng')
    await bam(chip().find((b) => b.textContent === 'Truyền thống')!)
    expect(o().some((b) => b.getAttribute('aria-pressed') === 'true')).toBe(false)
    expect(dangChon()).toBe('Trời xanh mai vàng')
    await cho()
    const luc = lanVe.length
    await bam(chip().find((b) => b.textContent === 'Hiện đại')!)
    await cho()
    const chon = o().filter((b) => b.getAttribute('aria-pressed') === 'true')
    expect(chon.map(ten)).toEqual(['Trời xanh mai vàng'])
    expect(chon[0].querySelector('.lt-dang-tick svg')).toBeTruthy()
    // đổi bộ lọc không vẽ lại thiệp với mẫu khác
    expect(lanVe.slice(luc).every((l) => l.mau === 'troi-xanh-mai-vang')).toBe(true)
  })

  it('chọn mẫu trong danh sách đã lọc thì đổi mẫu; tick chỉ ở mẫu đang chọn', async () => {
    await bam(chip().find((b) => b.textContent === 'Sang trọng')!)
    const hoiAn = o().find((b) => ten(b) === 'Đèn lồng Hội An')!
    await bam(hoiAn)
    await cho()
    expect(lanVe.at(-1)?.mau).toBe('hoi-an')
    expect(
      o()
        .filter((b) => b.querySelector('.lt-dang-tick'))
        .map(ten),
    ).toEqual(['Đèn lồng Hội An'])
    await bam(chip()[0])
    expect(
      o()
        .filter((b) => b.getAttribute('aria-pressed') === 'true')
        .map(ten),
    ).toEqual(['Đèn lồng Hội An'])
  })

  it('ô mẫu có ảnh thumbnail thật, nhãn Mới chỉ ở 6 mẫu mới', () => {
    for (const b of o()) {
      const m = MAU_THIEP_V1.find((x) => x.id === b.dataset.mau)!
      expect(b.querySelector('img')?.getAttribute('src')).toBe(`/thiep-mau/thumb-${m.id}.webp`)
      expect(!!b.querySelector('.lt-moi'), m.id).toBe(m.moi)
      if (m.moi) expect(b.querySelector('.lt-moi')?.textContent).toBe('Mới')
      // tên mẫu 1 dòng dưới dải thumbnail, có title đầy đủ; nhãn Mới nằm trong thumbnail
      expect(b.querySelector('.lt-o-ten')?.textContent, m.id).toBe(m.ten)
      expect(b.getAttribute('title'), m.id).toBe(m.ten)
      if (m.moi) expect(b.querySelector('.lt-o-anh .lt-moi'), m.id).toBeTruthy()
    }
    expect(o().filter((b) => b.querySelector('.lt-moi'))).toHaveLength(6)
  })
})
