/** @vitest-environment jsdom */
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { ManChao } from '../src/screens/ManChao'
import { ManGuiThiep } from '../src/screens/ManGuiThiep'
import { ManKetQua } from '../src/screens/ManKetQua'
import { ManXemThem } from '../src/screens/ManXemThem'
import { CachTinhPage } from '../src/pages/CachTinhPage'
import { canChiNam } from '../src/lib/amlich'
import { viDuCachTinh, viTriBanTrenThanh } from '../src/lib/cach-tinh-vi-du'
import { docThamSoKetQua } from '../src/lib/tham-so-ket-qua'
import { ManNamSinh } from '../src/screens/ManNamSinh'
import { namTheoConGiap } from '../src/lib/nam-theo-con-giap'
import { LIEN_KET } from '../src/config/lien-ket'
import { CON_GIAP_TEN, RIG_IDS } from '../src/lib/rig'
import { saveThiepDraft } from '../src/thiep/thiep-state'

vi.mock('../src/components/ConGiapView', () => ({ ConGiapView: () => null }))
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
          <Route path="/ket-qua" element={<ManKetQua />} />
          <Route path="/xem-them" element={<ManXemThem />} />
          <Route path="/cach-tinh" element={<CachTinhPage />} />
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
const go = (o: HTMLInputElement, chu: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(o, chu)
    o.dispatchEvent(new Event('input', { bubbles: true }))
  })
const link = (h: HTMLElement, chu: string) =>
  [...h.querySelectorAll('a')].find((a) => a.textContent?.trim() === chu)!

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

  it('chạm chip thì điền năm; gõ tay đè được và vẫn hỏi tháng, kể cả khi gõ đúng năm trên chip', async () => {
    const h = await ve('/nam-sinh?giap=mao')
    const o = h.querySelector<HTMLInputElement>('#nam-sinh')!
    expect([...h.querySelectorAll('.ns-chip-nam button')].map((b) => Number(b.textContent))).toEqual(
      namTheoConGiap('mao'),
    )
    await bam(nut(h, '1987'))
    expect(o.value).toBe('1987')
    expect(nut(h, '1987').getAttribute('aria-pressed')).toBe('true')
    await go(o, '1990')
    expect(o.value).toBe('1990')
    expect(nut(h, '1987').getAttribute('aria-pressed')).toBe('false')
    await go(o, '1999')
    expect(nut(h, '1999').getAttribute('aria-pressed')).toBe('false')
    await bam(nut(h, 'Nữ'))
    await bam(nut(h, 'Xem tuổi'))
    expect(viTri).toBe('/nam-sinh/thang?nam=1999&gioi=nu')
  })

  for (const id of RIG_IDS) {
    it(`tuổi ${CON_GIAP_TEN[id]}: chọn từng chip vào thẳng kết quả đúng con giáp, 4 trang tính như nhau`, async () => {
      for (const nam of namTheoConGiap(id)) {
        const h = await ve(`/nam-sinh?giap=${id}`)
        expect(h.textContent).toContain('Năm tính theo âm lịch.')
        await bam(nut(h, String(nam)))
        await bam(nut(h, 'Nữ'))
        await bam(nut(h, 'Xem tuổi'))
        const q = `nam=${nam}&gioi=nu&truocTet=0&amLich=1`
        expect(viTri).toBe(`/ket-qua?${q}`)
        expect(h.querySelector('h1')?.textContent).toBe(
          `Tuổi ${CON_GIAP_TEN[id]} · ${canChiNam(nam).canChi} ${nam}`,
        )
        expect(h.textContent).toContain(`Năm âm lịch ${nam}`)
        expect(h.textContent).not.toContain('dương lịch')
        // các trang sau giữ nguyên tham số và ra cùng năm âm
        expect(link(h, 'Tải ảnh tuổi của tôi').getAttribute('href')).toBe(`/anh-tuoi?${q}`)
        expect(link(h, 'Xem thêm về tuổi của bạn').getAttribute('href')).toBe(`/xem-them?${q}`)
        expect(link(h, 'Cách tính').getAttribute('href')).toBe(`/cach-tinh?${q}`)
        const p = new URLSearchParams(q)
        expect(docThamSoKetQua(p)).toEqual({ nam, amLich: true, gioi: 'nu', namAm: nam })
        const vd = viDuCachTinh(p)
        expect([vd.lunarYear, vd.rigId, vd.tuoiMu]).toEqual([nam, id, 2027 - nam + 1])
        expect(viTriBanTrenThanh(vd)).toBeNull()
        await bam(link(h, 'Xem thêm về tuổi của bạn'))
        expect(h.textContent).toContain(`Tuổi ${CON_GIAP_TEN[id]} · ${canChiNam(nam).canChi} ${nam}`)
        expect(link(h, 'Quay lại').getAttribute('href')).toBe(`/ket-qua?${q}`)
        act(() => root!.unmount())
        host!.remove()
      }
    })
  }

  it('amLich=1 thắng mọi tham số tháng; đổi Nam | Nữ vẫn giữ amLich', async () => {
    for (const du of ['truocTet=1', 'thang3=1', 'khongNho=1']) {
      const p = new URLSearchParams(`nam=1987&gioi=nam&${du}&amLich=1`)
      expect(docThamSoKetQua(p)?.namAm).toBe(1987)
      expect(viDuCachTinh(p).lunarYear).toBe(1987)
    }
    expect(docThamSoKetQua(new URLSearchParams('nam=1987&gioi=nam&truocTet=1'))?.namAm).toBe(1986)
    const h = await ve('/ket-qua?nam=1987&gioi=nam&truocTet=0&amLich=1')
    await bam(nut(h, 'Nữ'))
    expect(viTri).toBe('/ket-qua?nam=1987&gioi=nu&truocTet=0&amLich=1')
    // năm âm không được điền vào ô năm sinh dương của người khác
    expect(link(h, 'Xem tuổi người khác').getAttribute('href')).toBe('/nam-sinh?gioi=nu')
  })

  it('Cách tính ghi năm âm lịch; quay lại trang nhập thì chip vẫn đang chọn', async () => {
    let h = await ve('/cach-tinh?nam=1987&gioi=nu&truocTet=0&amLich=1')
    expect(h.textContent).toContain('tính theo năm âm lịch 1987 của bạn')
    expect(h.textContent).toContain('Bạn chọn năm âm lịch 1987: tuổi Mão.')
    act(() => root!.unmount())
    host!.remove()
    h = await ve('/nam-sinh?giap=mao&nam=1987&gioi=nu&amLich=1')
    expect(nut(h, '1987').getAttribute('aria-pressed')).toBe('true')
    await bam(nut(h, 'Xem tuổi'))
    expect(viTri).toBe('/ket-qua?nam=1987&gioi=nu&truocTet=0&amLich=1')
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
    expect([...h.querySelectorAll('h2')].map((e) => e.textContent)).toContain('Theo dõi kênh "Lều báo Happy"')
    expect(link(h, 'Mở fanpage Facebook').getAttribute('href')).toBe(LIEN_KET.fanpage)
  })
})

describe('chữ hiển thị: chính tả thống nhất, không còn chữ Follow', () => {
  it('src, data và script dựng ảnh mẫu không còn kiểu dấu cũ', () => {
    const file = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? file(path.join(dir, e.name)) : [path.join(dir, e.name)],
      )
    const tat = [...file('src'), ...file('data'), 'index.html', 'scripts/gen-thiep-mau.mjs'].filter((f) =>
      /\.(tsx?|json|html|mjs)$/.test(f),
    )
    const sai = tat.filter((f) =>
      /hỏa|thủy|khỏe|hòa|họa|follow|tử vi tháng/i.test(readFileSync(f, 'utf8').normalize('NFC')),
    )
    expect(sai).toEqual([])
  })
})
