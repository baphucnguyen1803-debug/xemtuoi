/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { ManKetQua } from '../src/screens/ManKetQua'
import { ManNamSinh } from '../src/screens/ManNamSinh'
import { saoChieuMenh } from '../src/lib/sao-chieu-menh'
import { docThamSoKetQua } from '../src/lib/tham-so-ket-qua'
import { tuoiMu } from '../src/lib/amlich'

vi.mock('../src/components/ConGiapView', () => ({ ConGiapView: () => null }))

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | null = null
let host: HTMLDivElement | null = null
let viTri = ''
let kieuDiChuyen = ''

function Do() {
  const l = useLocation()
  viTri = l.pathname + l.search
  kieuDiChuyen = useNavigationType()
  return null
}

async function ve(path: string) {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => {
    root!.render(
      <MemoryRouter initialEntries={[path]}>
        <Do />
        <Routes>
          <Route path="/ket-qua" element={<ManKetQua />} />
          <Route path="/nam-sinh" element={<ManNamSinh />} />
          <Route path="/nam-sinh/thang" element={<p>Tháng</p>} />
        </Routes>
      </MemoryRouter>,
    )
  })
  return host
}

beforeEach(() => {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
})

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
})

const nutGioi = (h: HTMLElement, ten: string) =>
  [...h.querySelectorAll<HTMLButtonElement>('.kq-gioi button')].find((b) => b.textContent === ten)!

const sao = (h: HTMLElement) =>
  [...h.querySelectorAll('li.card')].find((li) => li.textContent?.includes('Sao chiếu mệnh'))!.textContent ??
  ''

describe('trang kết quả: công tắc Nam | Nữ', () => {
  it('có 2 nút Nam, Nữ với icon, aria-pressed theo gioi trên URL, nút đang chọn có chữ trắng nền navy (class)', async () => {
    const h = await ve('/ket-qua?nam=1995&gioi=nam&truocTet=0')
    const g = h.querySelector('.kq-gioi')!
    expect(g.getAttribute('role')).toBe('group')
    const nut = [...g.querySelectorAll('button')]
    expect(nut.map((b) => b.textContent)).toEqual(['Nam', 'Nữ'])
    for (const b of nut) expect(b.querySelector('svg')).toBeTruthy()
    expect(nut.map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false'])
    expect(h.textContent).not.toContain('Sửa năm sinh')
    expect(h.textContent).toContain('Xem tuổi người khác')
  })

  it('bấm Nữ: sao chiếu mệnh đổi theo, chỉ đổi gioi trên URL, thay mục lịch sử, không cuộn trang', async () => {
    const h = await ve('/ket-qua?nam=1995&gioi=nam&truocTet=0')
    const namAm = docThamSoKetQua(new URLSearchParams('nam=1995&gioi=nam&truocTet=0'))!.namAm
    const saoNam = saoChieuMenh(tuoiMu(namAm, 2027), 'nam').ten
    const saoNu = saoChieuMenh(tuoiMu(namAm, 2027), 'nu').ten
    expect(saoNam).not.toBe(saoNu)
    expect(sao(h)).toContain(saoNam)
    await act(async () => {
      nutGioi(h, 'Nữ').click()
    })
    expect(viTri).toBe('/ket-qua?nam=1995&gioi=nu&truocTet=0')
    expect(kieuDiChuyen).toBe('REPLACE')
    expect(window.scrollTo).not.toHaveBeenCalled()
    expect(sao(h)).toContain(saoNu)
    expect(nutGioi(h, 'Nữ').getAttribute('aria-pressed')).toBe('true')
    expect(nutGioi(h, 'Nam').getAttribute('aria-pressed')).toBe('false')
    // Bấm lại đúng nút đang chọn: không đổi gì
    await act(async () => {
      nutGioi(h, 'Nữ').click()
    })
    expect(viTri).toBe('/ket-qua?nam=1995&gioi=nu&truocTet=0')
    // Về Nam
    await act(async () => {
      nutGioi(h, 'Nam').click()
    })
    expect(viTri).toBe('/ket-qua?nam=1995&gioi=nam&truocTet=0')
    expect(sao(h)).toContain(saoNam)
  })

  it('giữ nguyên nam, truocTet, thang3, khongNho khi đổi giới', async () => {
    for (const q of [
      'nam=1990&gioi=nam&truocTet=1',
      'nam=1988&gioi=nu&thang3=1',
      'nam=1985&gioi=nam&khongNho=1',
    ]) {
      act(() => root?.unmount())
      host?.remove()
      const h = await ve(`/ket-qua?${q}`)
      const gioiCu = new URLSearchParams(q).get('gioi')
      await act(async () => {
        nutGioi(h, gioiCu === 'nam' ? 'Nữ' : 'Nam').click()
      })
      const tu = new URLSearchParams(q)
      const den = new URLSearchParams(viTri.split('?')[1])
      expect(den.get('gioi')).toBe(gioiCu === 'nam' ? 'nu' : 'nam')
      tu.delete('gioi')
      den.delete('gioi')
      expect(Object.fromEntries(den)).toEqual(Object.fromEntries(tu))
    }
  })

  it('"Tải ảnh tuổi của tôi" mang gioi mới; "Xem thêm" và "Xem tuổi người khác" cũng theo', async () => {
    const h = await ve('/ket-qua?nam=1995&gioi=nam&truocTet=0')
    const link = (chu: string) => [...h.querySelectorAll('a')].find((a) => a.textContent?.trim() === chu)!
    expect(link('Tải ảnh tuổi của tôi').getAttribute('href')).toBe('/anh-tuoi?nam=1995&gioi=nam&truocTet=0')
    await act(async () => {
      nutGioi(h, 'Nữ').click()
    })
    expect(link('Tải ảnh tuổi của tôi').getAttribute('href')).toBe('/anh-tuoi?nam=1995&gioi=nu&truocTet=0')
    expect(link('Xem thêm về tuổi của bạn').getAttribute('href')).toBe(
      '/xem-them?nam=1995&gioi=nu&truocTet=0',
    )
    expect(link('Xem tuổi người khác').getAttribute('href')).toBe('/nam-sinh?nam=1995')
  })

  it('chưa chọn giới tính: hai nút chưa sáng, hiện sao của cả Nam và Nữ; bấm Nữ thì chỉ còn sao của nữ', async () => {
    const h = await ve('/ket-qua?nam=1987&truocTet=0&amLich=1')
    expect([...h.querySelectorAll('.kq-gioi button')].map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'false'])
    expect(sao(h)).toContain('Nam: Thái Dương')
    expect(sao(h)).toContain('Nữ: Thổ Tú')
    await act(async () => {
      nutGioi(h, 'Nữ').click()
    })
    expect(viTri).toBe('/ket-qua?nam=1987&truocTet=0&amLich=1&gioi=nu')
    expect(sao(h)).toContain('Thổ Tú')
    expect(sao(h)).not.toContain('Thái Dương')
    expect(sao(h)).not.toContain('Nữ:')
  })
})

describe('trang nhập năm sinh', () => {
  it('tiêu đề "Nhập năm sinh", nút chính "Xem tuổi"; không còn "Xem tuổi của tôi"', async () => {
    const h = await ve('/nam-sinh')
    expect(h.querySelector('h1')?.textContent).toBe('Nhập năm sinh')
    expect(h.querySelector('.btn-primary')?.textContent).toBe('Xem tuổi')
    expect(h.textContent).not.toContain('Xem tuổi của tôi')
  })

  it('chạm ô năm sinh thì bôi đen sẵn để gõ đè', async () => {
    const h = await ve('/nam-sinh?nam=1995&gioi=nu')
    const o = h.querySelector<HTMLInputElement>('#nam-sinh')!
    expect(o.value).toBe('1995')
    await act(async () => {
      o.focus()
    })
    expect(o.selectionStart).toBe(0)
    expect(o.selectionEnd).toBe(4)
  })

  it('không hỏi giới tính ở trang nhập (chọn ở trang kết quả)', async () => {
    const h = await ve('/nam-sinh?nam=1995&gioi=nu')
    expect([...h.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Xem tuổi'])
    expect(h.textContent).not.toContain('giới tính')
  })
})

describe('ScrollToTop', () => {
  it('đổi trang thì cuộn về đầu; chỉ đổi query (công tắc giới) thì không cuộn', async () => {
    const { ScrollToTop } = await import('../src/components/ScrollToTop')
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    await act(async () => {
      root!.render(
        <MemoryRouter initialEntries={['/ket-qua?nam=1995&gioi=nam&truocTet=0']}>
          <ScrollToTop />
          <Routes>
            <Route path="/ket-qua" element={<ManKetQua />} />
            <Route path="/nam-sinh" element={<p>Nhập</p>} />
          </Routes>
        </MemoryRouter>,
      )
    })
    const spy = window.scrollTo as unknown as ReturnType<typeof vi.fn>
    spy.mockClear()
    await act(async () => {
      nutGioi(host!, 'Nữ').click()
    })
    expect(spy).not.toHaveBeenCalled()
    await act(async () => {
      ;[...host!.querySelectorAll('a')].find((a) => a.textContent?.trim() === 'Xem tuổi người khác')!.click()
    })
    expect(spy).toHaveBeenCalledWith(0, 0)
  })
})
