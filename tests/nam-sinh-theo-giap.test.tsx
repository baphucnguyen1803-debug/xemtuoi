/** @vitest-environment jsdom */
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { ManChao } from '../src/screens/ManChao'
import { ManGuiThiep } from '../src/screens/ManGuiThiep'
import { ManNamSinh } from '../src/screens/ManNamSinh'
import { namTheoConGiap } from '../src/lib/nam-theo-con-giap'
import { CON_GIAP_TEN, RIG_IDS } from '../src/lib/rig'
import { saveThiepDraft } from '../src/thiep/thiep-state'

vi.mock('../src/thiep/veThiep', () => ({
  veThiep: async () => {},
  canvasToJpegBlob: async () => new Blob(['jpeg'], { type: 'image/jpeg' }),
  canvasToJpegDataUrl: () => 'data:image/jpeg;base64,xx',
}))
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | null = null
let host: HTMLDivElement | null = null
let viTri = ''

function Do() {
  const l = useLocation()
  viTri = l.pathname + l.search
  return null
}

async function ve(duong: string) {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => {
    root!.render(
      <MemoryRouter initialEntries={[duong]}>
        <Do />
        <Routes>
          <Route path="/" element={<ManChao />} />
          <Route path="/nam-sinh" element={<ManNamSinh />} />
          <Route path="/nam-sinh/thang" element={<p>Tháng</p>} />
          <Route path="/gui-thiep" element={<ManGuiThiep />} />
        </Routes>
      </MemoryRouter>,
    )
  })
  return host
}

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
})

const nut = (h: HTMLElement, chu: string) =>
  [...h.querySelectorAll('button')].find((b) => b.textContent?.trim() === chu)!
const bam = (e: HTMLElement) => act(async () => e.click())

describe('chọn con giáp ở trang đầu → chip năm sinh', () => {
  it('các năm 1930–2026 chia đủ cho 12 con giáp, không sót không trùng', () => {
    expect(namTheoConGiap('mao')).toEqual([1939, 1951, 1963, 1975, 1987, 1999, 2011, 2023])
    const tat = RIG_IDS.flatMap(namTheoConGiap).sort((a, b) => a - b)
    expect(tat).toEqual(Array.from({ length: 97 }, (_, i) => 1930 + i))
  })

  it('12 ô con giáp mở /nam-sinh?giap=<id>, tiêu đề đúng tên', async () => {
    const h = await ve('/')
    const o = [...h.querySelectorAll<HTMLAnchorElement>('.zodiac-tile')]
    expect(o.map((a) => a.getAttribute('href'))).toEqual(RIG_IDS.map((id) => `/nam-sinh?giap=${id}`))
    await bam(o[RIG_IDS.indexOf('mao')])
    expect(viTri).toBe('/nam-sinh?giap=mao')
    expect(h.querySelector('h1')?.textContent).toBe('Tuổi Mão sinh năm nào?')
  })

  it('chạm chip thì điền năm; gõ tay đè được; đi tiếp với năm đã điền', async () => {
    const h = await ve('/nam-sinh?giap=mao')
    const o = h.querySelector<HTMLInputElement>('#nam-sinh')!
    expect([...h.querySelectorAll('.ns-chip-nam button')].map((b) => Number(b.textContent))).toEqual(
      namTheoConGiap('mao'),
    )
    await bam(nut(h, '1987'))
    expect(o.value).toBe('1987')
    expect(nut(h, '1987').getAttribute('aria-pressed')).toBe('true')
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(o, '1990')
      o.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(o.value).toBe('1990')
    expect(nut(h, '1987').getAttribute('aria-pressed')).toBe('false')
    await bam(nut(h, '1999'))
    await bam(nut(h, 'Nữ'))
    await bam(nut(h, 'Xem tuổi'))
    expect(viTri).toBe('/nam-sinh/thang?nam=1999&gioi=nu')
  })

  it('giap lạ hoặc không có: trang nhập như cũ, không có chip', async () => {
    const h = await ve('/nam-sinh?giap=meo')
    expect(h.querySelector('h1')?.textContent).toBe('Nhập năm sinh')
    expect(h.querySelector('.ns-chip-nam')).toBeNull()
    expect(CON_GIAP_TEN.mao).toBe('Mão')
  })
})

describe('trang gửi thiệp', () => {
  it('không còn dòng chữ chứa link dài, vẫn có nút Sao chép link mời làm thiệp', async () => {
    saveThiepDraft({
      mau: 'cau-doi',
      rigId: 'mui',
      gui: 'Bố mẹ',
      tu: 'Con',
      loiChuc: 'Chúc mừng năm mới.',
      ve1: '',
      ve2: '',
    })
    const h = await ve('/gui-thiep')
    expect(nut(h, 'Sao chép link mời làm thiệp')).toBeTruthy()
    expect(h.textContent).not.toMatch(/https?:\/\//)
    expect(h.textContent).not.toContain('Làm thiệp Tết con giáp tặng người thân')
  })
})

describe('chính tả hiển thị: Hoả, Thuỷ, khoẻ', () => {
  it('src, data và script dựng ảnh mẫu không còn kiểu dấu cũ', () => {
    const file = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? file(path.join(dir, e.name)) : [path.join(dir, e.name)],
      )
    const tat = [...file('src'), ...file('data'), 'index.html', 'scripts/gen-thiep-mau.mjs'].filter((f) =>
      /\.(tsx?|json|html|mjs)$/.test(f),
    )
    const sai = tat.filter((f) => /hỏa|thủy|khỏe/i.test(readFileSync(f, 'utf8').normalize('NFC')))
    expect(sai).toEqual([])
  })
})
