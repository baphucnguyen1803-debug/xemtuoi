/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { BanDungODau } from '../src/components/BanDungODau'
import { CachTinhPage } from '../src/pages/CachTinhPage'
import { quanHeDoiThuong } from '../src/lib/ban-va-nam-de'
import { RIG_IDS } from '../src/lib/rig'
import { viDuCachTinh } from '../src/lib/cach-tinh-vi-du'
import { tuoiData } from '../src/lib/tuoi-data'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | null = null
let host: HTMLDivElement | null = null

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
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

const bam = async (h: HTMLElement, chu: string) => {
  const nut = [...h.querySelectorAll('button')].find((b) => b.textContent?.trim() === chu)
  expect(nut, chu).toBeTruthy()
  await act(async () => {
    nut!.click()
  })
}

describe('Bạn đứng ở đâu: 3 bước', () => {
  it('Tiếp qua 3 bước, bước 3 có thẻ quan hệ và nút Định nghĩa, rồi Xem cả vòng', async () => {
    const h = await dung(<BanDungODau rigId="mao" />)
    expect(h.textContent).toContain('Năm 2027 là năm con Dê (Mùi)')
    expect(h.querySelectorAll('.bd-muc').length).toBe(12)
    await bam(h, 'Tiếp')
    expect(h.textContent).toContain('Bạn tuổi Mão')
    await bam(h, 'Tiếp')
    expect(h.textContent).toContain('Bạn và năm Dê')
    expect(h.textContent).toContain('hội bạn thân')
    expect(h.textContent).toContain('Tốt')
    expect(h.querySelector('button.la-gi-nut[aria-label^="Định nghĩa: "]')).toBeTruthy()
    await bam(h, 'Xem cả vòng')
    const ngua = h.querySelector('button[aria-label="Tuổi Ngọ"]') as HTMLButtonElement
    await act(async () => {
      ngua.click()
    })
    // Mão (người xem) và Ngọ: không nhóm, không nhị hợp, không xung, không hại
    expect(h.querySelector('.bd-cau')?.textContent).toContain('Tuổi Ngọ và bạn (tuổi Mão) không có quan hệ đặc biệt')
  })

  it('mọi tuổi cùng một khuôn câu: có nhãn Tốt/Trung bình/Lưu ý và kết luận sau dấu —', () => {
    for (const id of RIG_IDS) {
      const q = quanHeDoiThuong(id)
      expect(['Tốt', 'Trung bình', 'Lưu ý']).toContain(q.nhan)
      expect(q.cau, id).toMatch(/ — .+\.$/)
      expect(q.cau.split(' ').length, id).toBeLessThanOrEqual(16)
    }
    expect(quanHeDoiThuong('suu').nhan).toBe('Lưu ý')
    expect(quanHeDoiThuong('ngo').nhan).toBe('Tốt')
  })

  it('mỗi thuật ngữ có nút Định nghĩa trong data (kể cả hại)', () => {
    for (const k of ['tam_hop', 'nhi_hop', 'xung', 'hai', 'thai_tue'] as const) {
      expect(tuoiData.la_gi[k]?.noi_dung, k).toBeTruthy()
      expect(tuoiData.la_gi[k]?.nguon?.link, k).toMatch(/^https:/)
    }
  })

  it('CSS: hoạt hình ≤ 600ms và tắt khi giảm chuyển động', async () => {
    const { readFileSync } = await import('node:fs')
    const css = readFileSync('src/styles/global.css', 'utf8')
    expect(css).toContain('@media (prefers-reduced-motion: reduce)')
    const khoi = css.slice(css.indexOf('/* ——— "Bạn đứng ở đâu'))
    for (const m of khoi.matchAll(/animation:[^;]*?(\d+)ms[^;]*?(?:(\d+)ms)?;/g)) {
      expect(Number(m[1])).toBeLessThanOrEqual(600)
    }
  })
})

describe('Xem cả vòng: vòng ở trên, chip lọc bên dưới, cuộn vòng vào giữa', () => {
  async function moVong() {
    const h = await dung(<BanDungODau rigId="hoi" />)
    await bam(h, 'Tiếp')
    await bam(h, 'Tiếp')
    await bam(h, 'Xem cả vòng')
    return h
  }
  const chipHoiBan = (h: HTMLElement) =>
    [...h.querySelectorAll<HTMLButtonElement>('.bd-chip')].find((b) => b.textContent?.includes('Hội bạn thân'))!

  it('vòng ngay dưới tiêu đề, hàng chip nằm bên dưới vòng', async () => {
    const h = await moVong()
    const tieuDe = h.querySelector('.bd-tieu-de')!
    const vong = h.querySelector('.bd-vong')!
    const chip = h.querySelector('.bd-chip-hang')!
    expect(tieuDe.compareDocumentPosition(vong) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(vong.compareDocumentPosition(chip) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    // không có đoạn nào chen giữa tiêu đề và vòng
    expect(tieuDe.nextElementSibling?.contains(vong)).toBe(true)
  })

  function gia(rect: { top: number; bottom: number }, giam: boolean) {
    const goi: Array<ScrollIntoViewOptions | undefined> = []
    Element.prototype.scrollIntoView = function (o?: boolean | ScrollIntoViewOptions) {
      goi.push(o as ScrollIntoViewOptions)
    }
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () => ({ ...rect, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON() {} }) as DOMRect,
    )
    window.matchMedia = ((q: string) => ({
      matches: giam && q.includes('prefers-reduced-motion'),
      media: q,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      onchange: null,
      dispatchEvent: () => false,
    })) as typeof window.matchMedia
    return goi
  }

  it('chạm chip khi vòng nằm ngoài màn hình: cuộn mượt để vòng vào giữa', async () => {
    const h = await moVong()
    const goi = gia({ top: -120, bottom: 400 }, false)
    await act(async () => {
      chipHoiBan(h).click()
    })
    expect(goi).toEqual([{ block: 'center', behavior: 'smooth' }])
    vi.restoreAllMocks()
  })

  it('giảm chuyển động: cuộn tức thì; vòng đã nằm trọn trong màn hình: không cuộn', async () => {
    const h = await moVong()
    const goi = gia({ top: -50, bottom: 300 }, true)
    await act(async () => {
      chipHoiBan(h).click()
    })
    expect(goi).toEqual([{ block: 'center', behavior: 'auto' }])
    goi.length = 0
    vi.restoreAllMocks()
    const g2 = gia({ top: 20, bottom: Math.max(100, window.innerHeight - 20) }, false)
    await act(async () => {
      chipHoiBan(h).click()
    })
    expect(g2).toEqual([])
    vi.restoreAllMocks()
  })
})

describe('Trang Cách tính', () => {
  it('mặc định ví dụ 1995, không có link nguồn, có câu tham khảo chung', async () => {
    const vd = viDuCachTinh(new URLSearchParams(''))
    expect(vd.namSinh).toBe(1995)
    expect(vd.caNhan).toBe(false)
    const h = await dung(
      <MemoryRouter initialEntries={['/cach-tinh']}>
        <CachTinhPage />
      </MemoryRouter>,
    )
    expect(h.querySelectorAll('a[href^="http"]').length).toBe(0)
    expect(h.textContent).toContain('Cách tính được tham khảo từ các trang lịch âm và báo điện tử như')
    for (const id of ['am-lich', 'sao', 'thai-tue', 'tam-tai', 'menh']) {
      expect(h.querySelector(`#${id}`), id).toBeTruthy()
    }
    expect(h.textContent).toContain('Nguồn khác nhau ở tuổi Thìn')
    expect(h.textContent).toContain('2027 − 1995 + 1')
  })

  it('theo năm sinh trên URL, trước Tết lùi về năm trước', async () => {
    const vd = viDuCachTinh(new URLSearchParams('nam=1995&gioi=nu&truocTet=1'))
    expect(vd.lunarYear).toBe(1994)
    expect(vd.rigId).toBe('tuat')
    expect(vd.tuoiMu).toBe(34)
    const h = await dung(
      <MemoryRouter initialEntries={['/cach-tinh?nam=1995&gioi=nu&truocTet=1']}>
        <CachTinhPage />
      </MemoryRouter>,
    )
    expect(h.textContent).toContain('34 chia 9 dư 7')
    expect(h.querySelectorAll('.ct-vong').length).toBe(1)
  })
})
