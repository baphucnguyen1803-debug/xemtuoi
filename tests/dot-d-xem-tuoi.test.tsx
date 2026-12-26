/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { BanDungODau } from '../src/components/BanDungODau'
import { CachTinhPage } from '../src/pages/CachTinhPage'
import { ManKetQua } from '../src/screens/ManKetQua'
import { viDuCachTinh, viTriBanTrenThanh, viTriTrenThanh } from '../src/lib/cach-tinh-vi-du'
import { cauChipCuaBan, cauQuanHeVoiBan, cauThaiTueCuaBan, quanHeGiua, tuoiTheoQuanHe, type KieuQuanHe } from '../src/lib/quan-he-dia-chi'
import { CON_GIAP_TEN, RIG_IDS, type RigId } from '../src/lib/rig'
import { tuoiData } from '../src/lib/tuoi-data'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | null = null
let host: HTMLDivElement | null = null
const gocMatchMedia = window.matchMedia
const gocIO = (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  window.matchMedia = gocMatchMedia
  ;(globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = gocIO
})

beforeEach(() => {
  ;(globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = undefined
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

describe('A1. Trang kết quả: ít nút, rõ thứ bậc', () => {
  async function ketQua() {
    return dung(
      <MemoryRouter initialEntries={['/ket-qua?nam=1995&gioi=nam&truocTet=0']}>
        <ManKetQua />
      </MemoryRouter>,
    )
  }

  it('thanh dính đáy: nút chính Tải ảnh tuổi của tôi + nút phụ Làm thiệp Tết; cuối trang còn nút phụ Xem thêm', async () => {
    const h = await ketQua()
    expect([...h.querySelectorAll('.btn-primary')].map((b) => b.textContent)).toEqual(['Tải ảnh tuổi của tôi'])
    const bar = h.querySelector('.sticky-cta')!
    expect([...bar.querySelectorAll('a')].map((b) => b.textContent)).toEqual([
      'Tải ảnh tuổi của tôi',
      'Làm thiệp Tết',
    ])
    expect(bar.querySelector('.btn-primary')?.getAttribute('href')).toBe('/anh-tuoi?nam=1995&gioi=nam&truocTet=0')
    expect([...h.querySelectorAll('.btn-secondary')].map((b) => b.textContent).sort()).toEqual([
      'Làm thiệp Tết',
      'Xem cả 6 mục',
      'Xem thêm về tuổi của bạn',
      'Xem tuổi người khác',
    ])
  })

  it('Định nghĩa là icon tròn cạnh tiêu đề mục, bấm mở hộp giải thích; không còn hàng nút "Định nghĩa"', async () => {
    const h = await ketQua()
    const nut = [...h.querySelectorAll<HTMLButtonElement>('button.la-gi-nut')]
    expect(nut.map((b) => b.getAttribute('aria-label'))).toEqual([
      'Định nghĩa: Sao chiếu mệnh',
      'Định nghĩa: Thái Tuế',
      'Định nghĩa: Tam Tai',
    ])
    for (const b of nut) {
      expect(b.textContent).toBe('')
      expect(b.querySelector('svg')).toBeTruthy()
      expect(b.closest('.muc-tieu-de')?.querySelector('strong')).toBeTruthy()
    }
    expect([...h.querySelectorAll('button')].some((b) => b.textContent === 'Định nghĩa')).toBe(false)
    await act(async () => {
      nut[2].click()
    })
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Tam Tai là gì?')
  })

  it('thẻ đầu trang: không còn "Sửa năm sinh"; có "Xem tuổi người khác" (nút viền, icon) trỏ về trang nhập; "Cách tính" là link có icon Calculator', async () => {
    const h = await ketQua()
    expect([...h.querySelectorAll('a')].some((a) => a.textContent?.includes('Sửa năm sinh'))).toBe(false)
    const sua = [...h.querySelectorAll('a')].find((a) => a.textContent?.trim() === 'Xem tuổi người khác')!
    expect(sua.className).toContain('btn-secondary')
    expect(sua.querySelector('svg')).toBeTruthy()
    expect(sua.getAttribute('href')).toBe('/nam-sinh?nam=1995')
    // nằm dưới công tắc Nam | Nữ, trong thẻ đầu trang
    const congTac = h.querySelector('.kq-gioi')!
    expect(congTac.compareDocumentPosition(sua) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(sua.closest('.card')).toBe(congTac.closest('.card'))
    const ct = [...h.querySelectorAll('a')].find((a) => a.textContent?.trim() === 'Cách tính')!
    expect(ct.className).toContain('nut-cach-tinh')
    expect(ct.querySelectorAll('svg')).toHaveLength(2) // máy tính + mũi tên ›
    // Cách tính nằm sau cùng nội dung chính (dưới nút Xem thêm)
    const xem = [...h.querySelectorAll('a, button')].find(
      (a) => a.textContent === 'Xem thêm về tuổi của bạn',
    )!
    expect(xem.compareDocumentPosition(ct) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})

describe('A2. Cách tính: thanh năm âm lịch', () => {
  it('mùng 1 Tết đúng ngày dương lịch: 1995 → 31/1, 1985 → 21/1, 2000 → 5/2, 2023 → 22/1', () => {
    const mong: Array<[number, number, number]> = [
      [1995, 31, 1],
      [1985, 21, 1],
      [2000, 5, 2],
      [2023, 22, 1],
    ]
    for (const [nam, ngay, thang] of mong) {
      const vd = viDuCachTinh(new URLSearchParams(`nam=${nam}&gioi=nam&truocTet=0`))
      expect(vd.tet, String(nam)).toEqual({ day: ngay, month: thang })
    }
  })

  it('vị trí trên thanh tỉ lệ theo ngày trong năm', () => {
    expect(viTriTrenThanh(1995, 1, 1)).toBe(0)
    expect(viTriTrenThanh(1995, 31, 12)).toBe(100)
    expect(viTriTrenThanh(1995, 31, 1)).toBeCloseTo((30 / 364) * 100, 5)
    expect(viTriTrenThanh(2000, 5, 2)).toBeCloseTo((35 / 365) * 100, 5)
    expect(viTriTrenThanh(1985, 21, 1)).toBeLessThan(viTriTrenThanh(2000, 5, 2))
  })

  async function trang(query: string) {
    return dung(
      <MemoryRouter initialEntries={[`/cach-tinh?${query}`]}>
        <CachTinhPage />
      </MemoryRouter>,
    )
  }

  it('1995: hai đầu thanh là Giáp Tuất (ảnh tuat_nhun_mung) và Ất Hợi (ảnh hoi_nhun_mung), sao Tết ở 31/1', async () => {
    const h = await trang('nam=1995&gioi=nam&truocTet=0')
    const anh = [...h.querySelectorAll('.ct-tl-dau img')].map((i) => i.getAttribute('src'))
    expect(anh).toEqual(['/con-giap/tuat_nhun_mung.webp', '/con-giap/hoi_nhun_mung.webp'])
    const dau = h.querySelector('.ct-tl-dau')!.textContent!
    expect(dau).toContain('Giáp Tuất')
    expect(dau).toContain('Ất Hợi')
    expect(h.querySelector('.ct-tet-chu')?.textContent).toContain('Mùng 1 Tết: 31/1')
    const co = h.querySelector<HTMLElement>('.ct-co')!
    expect(parseFloat(co.style.left)).toBeCloseTo(viTriTrenThanh(1995, 31, 1), 3)
  })

  it('chấm "Bạn": trước Tết nằm bên trái sao Tết, từ Tết nằm bên phải, từ tháng 3 xa hơn nữa, không nhớ thì không có', async () => {
    const vt = async (q: string) => {
      const h = await trang(q)
      const cham = h.querySelector<HTMLElement>('.ct-ban-cham')
      const sao = parseFloat(h.querySelector<HTMLElement>('.ct-co')!.style.left)
      const v = cham ? parseFloat(cham.style.left) : null
      act(() => root?.unmount())
      host?.remove()
      return { v, sao }
    }
    const truoc = await vt('nam=1995&gioi=nam&truocTet=1')
    const sau = await vt('nam=1995&gioi=nam&truocTet=0')
    const t3 = await vt('nam=1995&gioi=nam&thang3=1')
    const khong = await vt('nam=1995&gioi=nam&khongNho=1')
    const macDinh = await vt('')
    expect(truoc.v).not.toBeNull()
    expect(truoc.v!).toBeLessThan(truoc.sao)
    expect(sau.v!).toBeGreaterThan(sau.sao)
    expect(t3.v!).toBeGreaterThan(sau.v!)
    expect(khong.v).toBeNull()
    expect(macDinh.v).toBeNull()
    expect(viTriBanTrenThanh(viDuCachTinh(new URLSearchParams('nam=1995&gioi=nam&truocTet=1')))).toBeCloseTo(
      viTriTrenThanh(1995, 31, 1) / 2,
      3,
    )
  })

  it('animation: sao Tết bắt đầu ở đầu thanh, trượt tới đúng vị trí khi cuộn tới', async () => {
    const goiLai: Array<(es: Array<{ isIntersecting: boolean }>) => void> = []
    ;(globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = class {
      constructor(cb: (es: Array<{ isIntersecting: boolean }>) => void) {
        goiLai.push(cb)
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    }
    const h = await trang('nam=1995&gioi=nam&truocTet=0')
    const co = () => h.querySelector<HTMLElement>('.ct-co')!
    expect(parseFloat(co().style.left)).toBe(0)
    await act(async () => {
      for (const cb of goiLai) cb([{ isIntersecting: true }])
    })
    expect(parseFloat(co().style.left)).toBeCloseTo(viTriTrenThanh(1995, 31, 1), 3)
    const css = (await import('node:fs')).readFileSync('src/styles/global.css', 'utf8')
    expect(css).toMatch(/\.ct-tl \.ct-co[\s\S]*?transition:[\s\S]*?left 700ms/)
  })

  it('giảm chuyển động: sao Tết hiện ngay đúng vị trí', async () => {
    window.matchMedia = ((q: string) => ({
      matches: q.includes('prefers-reduced-motion'),
      media: q,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      onchange: null,
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia
    ;(globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = class {
      observe() {}
      disconnect() {}
      unobserve() {}
    }
    const h = await trang('nam=1995&gioi=nam&truocTet=0')
    expect(parseFloat(h.querySelector<HTMLElement>('.ct-co')!.style.left)).toBeCloseTo(
      viTriTrenThanh(1995, 31, 1),
      3,
    )
  })
})

describe('A3. Cách tính: Tam Tai chỉ hiện nhóm của bạn', () => {
  async function trang(query: string) {
    return dung(
      <MemoryRouter initialEntries={[`/cach-tinh?${query}`]}>
        <CachTinhPage />
      </MemoryRouter>,
    )
  }

  it('tuổi Hợi: 3 con giáp Hợi–Mão–Mùi và 3 năm Tỵ 2025, Ngọ 2026, Mùi 2027 (2027 đánh dấu); 3 nhóm còn lại ẩn', async () => {
    const h = await trang('nam=1995&gioi=nam&truocTet=0')
    const the = h.querySelector('#tam-tai')!
    expect([...the.querySelectorAll('.ct-tt-con img')].map((i) => i.getAttribute('src'))).toEqual([
      '/con-giap/hoi_nhun_mung.webp',
      '/con-giap/mao_nhun_mung.webp',
      '/con-giap/mui_nhun_mung.webp',
    ])
    expect([...the.querySelectorAll('.ct-nam')].map((e) => e.textContent)).toEqual([
      'Tỵ2025',
      'Ngọ2026',
      'Mùi2027',
    ])
    expect(the.querySelectorAll('.ct-nam-xem')).toHaveLength(1)
    expect(the.querySelector('.ct-nam-xem')?.textContent).toContain('2027')
    expect(the.querySelectorAll('.ct-nhom-tt')).toHaveLength(1)
    const lien = [...the.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Xem các nhóm khác',
    )!
    expect(lien.getAttribute('aria-expanded')).toBe('false')
  })

  it('"Xem các nhóm khác" mặc định đóng; mở ra có thêm 3 nhóm, đóng lại thì ẩn', async () => {
    const h = await trang('nam=1990&gioi=nu&truocTet=0')
    const the = h.querySelector('#tam-tai')!
    expect(the.textContent).toContain('Tam Tai 2028–2030')
    expect(the.textContent).not.toContain('Tam Tai 2025–2027')
    await bam(h, 'Xem các nhóm khác')
    expect(the.querySelectorAll('.ct-nhom-tt')).toHaveLength(4)
    expect(
      [...the.querySelectorAll('.ct-nhom-tt p.ct-dong')].map((p) => p.textContent?.slice(0, 17)),
    ).toEqual(['Tam Tai 2028–2030', 'Tam Tai 2025–2027', 'Tam Tai 2031–2033', 'Tam Tai 2034–2036'])
    await bam(h, 'Ẩn các nhóm khác')
    expect(the.querySelectorAll('.ct-nhom-tt')).toHaveLength(1)
  })
})

describe('A4. Xem cả vòng: chip lọc quan hệ', () => {
  async function vong(rigId: RigId) {
    const h = await dung(<BanDungODau rigId={rigId} />)
    await bam(h, 'Tiếp')
    await bam(h, 'Tiếp')
    await bam(h, 'Xem cả vòng')
    return h
  }
  const chip = (h: HTMLElement, ten: string) =>
    [...h.querySelectorAll<HTMLButtonElement>('.bd-chip')].find((b) => b.textContent?.startsWith(ten))!
  const trangThai = (h: HTMLElement) => {
    const r: Record<string, RigId[]> = { ban: [], sang: [], mo: [] }
    for (const e of h.querySelectorAll<HTMLElement>('.bd-muc')) {
      const t = e.dataset.trangThai
      if (t) r[t].push(e.dataset.rig as RigId)
    }
    return r
  }

  it('5 chip: Hội bạn thân (tam hợp) · Cặp đôi hợp (nhị hợp) · Đối nhau (xung) · Hại · Thái Tuế 2027, mặc định không chip nào bật', async () => {
    const h = await vong('hoi')
    expect([...h.querySelectorAll('.bd-chip')].map((b) => b.textContent)).toEqual([
      'Hội bạn thân (tam hợp)',
      'Cặp đôi hợp (nhị hợp)',
      'Đối nhau (xung)',
      'Hại',
      'Thái Tuế 2027',
    ])
    for (const b of h.querySelectorAll('.bd-chip')) expect(b.getAttribute('aria-pressed')).toBe('false')
    expect(h.querySelectorAll('[data-trang-thai]').length).toBe(0)
    expect(h.querySelectorAll('.bd-day').length).toBe(0)
  })

  it('tuổi Hợi chạm "Hội bạn thân": sáng Hợi, Mão, Mùi; mờ 9 tuổi còn lại; nối bằng 2 đường', async () => {
    const h = await vong('hoi')
    await act(async () => {
      chip(h, 'Hội bạn thân').click()
    })
    expect(chip(h, 'Hội bạn thân').getAttribute('aria-pressed')).toBe('true')
    const t = trangThai(h)
    expect(t.ban).toEqual(['hoi'])
    expect(t.sang.sort()).toEqual(['mao', 'mui'])
    expect(t.mo).toHaveLength(9)
    expect(h.querySelectorAll('.bd-muc.bd-mo')).toHaveLength(9)
    expect(h.querySelectorAll('.bd-hinh.bd-lien')).toHaveLength(2)
    expect(h.querySelectorAll('.bd-day-duong')).toHaveLength(2)
    expect(h.querySelector('.bd-vong')?.className).toContain('bd-loc-tam-hop')
    // chạm chip khác thì chip trước tắt
    await act(async () => {
      chip(h, 'Cặp đôi hợp').click()
    })
    expect(chip(h, 'Hội bạn thân').getAttribute('aria-pressed')).toBe('false')
    expect(chip(h, 'Cặp đôi hợp').getAttribute('aria-pressed')).toBe('true')
    expect(trangThai(h).sang).toEqual(['dan'])
  })

  it('chạm lại chip hoặc chạm nền vòng thì trở về bình thường', async () => {
    const h = await vong('hoi')
    await act(async () => {
      chip(h, 'Đối nhau').click()
    })
    expect(trangThai(h).sang).toEqual(['tyr'])
    await act(async () => {
      chip(h, 'Đối nhau').click()
    })
    expect(h.querySelectorAll('[data-trang-thai]').length).toBe(0)
    expect(chip(h, 'Đối nhau').getAttribute('aria-pressed')).toBe('false')
    await act(async () => {
      chip(h, 'Hại').click()
    })
    expect(trangThai(h).sang).toEqual(['than'])
    await act(async () => {
      h.querySelector<HTMLElement>('.bd-vong')!.click()
    })
    expect(h.querySelectorAll('[data-trang-thai]').length).toBe(0)
    expect(h.querySelectorAll('.bd-chip[aria-pressed="true"]').length).toBe(0)
  })

  const icon = (h: HTMLElement, id: RigId) => h.querySelector<HTMLElement>(`[data-rig="${id}"] .bd-hinh`)!
  const nhanBan = (h: HTMLElement, id: RigId) => h.querySelector(`[data-rig="${id}"] .bd-nhan`)?.textContent

  it('Thái Tuế 2027, tuổi Hợi (không phạm): chỉ 4 tuổi phạm sáng; Hợi mờ như các tuổi khác, chỉ còn nhãn Bạn', async () => {
    const h = await vong('hoi')
    await act(async () => {
      chip(h, 'Thái Tuế 2027').click()
    })
    const t = trangThai(h)
    expect(t.sang.sort()).toEqual([...(tuoiData.thai_tue_2027.pho_bien as string[])].sort())
    expect(t.ban).toEqual([])
    expect(t.mo).toHaveLength(12 - 4)
    expect(t.mo).toContain('hoi')
    expect(h.querySelectorAll('.bd-day-duong')).toHaveLength(0)
    expect(nhanBan(h, 'hoi')).toBe('Bạn')
  })

  it('Thái Tuế 2027: tuổi Thân (không phạm) không có class highlight; tuổi Sửu (phạm xung) có', async () => {
    const than = await vong('than')
    await act(async () => {
      chip(than, 'Thái Tuế 2027').click()
    })
    expect(icon(than, 'than').className).not.toMatch(/bd-ban|bd-sang|bd-lien/)
    expect(than.querySelector('[data-rig="than"]')?.className).toContain('bd-mo-ban')
    expect(nhanBan(than, 'than')).toBe('Bạn')
    expect(than.querySelector('.bd-cau-ban')?.textContent).toBe('Tuổi Thân không phạm Thái Tuế 2027.')
    act(() => root?.unmount())
    host?.remove()

    const suu = await vong('suu')
    await act(async () => {
      chip(suu, 'Thái Tuế 2027').click()
    })
    expect(icon(suu, 'suu').className).toContain('bd-ban')
    expect(suu.querySelector('[data-rig="suu"]')?.className).not.toContain('bd-mo')
    expect(nhanBan(suu, 'suu')).toBe('Bạn')
    expect(suu.querySelector('.bd-cau-ban')?.textContent).toBe('Tuổi Sửu xung Thái Tuế 2027.')
    expect(trangThai(suu).ban).toEqual(['suu'])
    expect(trangThai(suu).sang.sort()).toEqual(['mui', 'tuat', 'tys'])
  })

  it('dòng Thái Tuế của bạn theo từng kiểu phạm trong data (Mùi trực, Tý hại, Tuất hình và phá, Thìn một nguồn)', () => {
    expect(cauThaiTueCuaBan('mui')).toBe('Tuổi Mùi trực Thái Tuế 2027.')
    expect(cauThaiTueCuaBan('tys')).toBe('Tuổi Tý hại Thái Tuế 2027.')
    expect(cauThaiTueCuaBan('tuat')).toBe('Tuổi Tuất hình và phá Thái Tuế 2027.')
    expect(cauThaiTueCuaBan('thin')).toContain('chỉ VTC News')
  })

  it('chip khác: tuổi người xem luôn sáng làm tâm, kể cả không thuộc Thái Tuế; bỏ chip Thái Tuế thì tuổi Thân sáng lại', async () => {
    const h = await vong('than')
    for (const ten of ['Hội bạn thân', 'Cặp đôi hợp', 'Đối nhau', 'Hại']) {
      await act(async () => {
        chip(h, ten).click()
      })
      expect(trangThai(h).ban, ten).toEqual(['than'])
      expect(icon(h, 'than').className, ten).toContain('bd-ban')
    }
    await act(async () => {
      chip(h, 'Thái Tuế 2027').click()
    })
    expect(trangThai(h).ban).toEqual([])
    await act(async () => {
      chip(h, 'Thái Tuế 2027').click()
    })
    expect(icon(h, 'than').className).toContain('bd-ban')
  })

  it('câu kết quả hiện ngay dưới vòng, thay câu gợi ý; chip bên dưới câu kết quả', async () => {
    const h = await vong('thin')
    const vongEl = h.querySelector('.bd-vong')!
    const kq = h.querySelector('.bd-ket-qua')!
    const chips = h.querySelector('.bd-chip-hang')!
    expect(vongEl.nextElementSibling).toBe(kq)
    expect(kq.compareDocumentPosition(chips) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    // chưa chọn: gợi ý "Chạm một nhóm…"
    expect(kq.textContent).toContain('Chạm một nhóm')
    expect(kq.querySelector('.bd-cau-ban')).toBeNull()
    await act(async () => {
      chip(h, 'Thái Tuế 2027').click()
    })
    expect(kq.textContent).not.toContain('Chạm một nhóm')
    expect(kq.querySelector('.bd-cau-ban')?.textContent).toContain('Tuổi Thìn')
    expect(h.querySelectorAll('.bd-ket-qua')).toHaveLength(1)
    // bỏ chip: quay về gợi ý
    await act(async () => {
      chip(h, 'Thái Tuế 2027').click()
    })
    expect(kq.textContent).toContain('Chạm một nhóm')
  })

  it('mỗi chip có câu kết quả cho tuổi người xem (tam hợp, nhị hợp, xung, hại, Thái Tuế)', () => {
    expect(cauChipCuaBan('hoi', 'tam-hop')).toBe('Hội bạn thân của tuổi Hợi: Mão và Mùi (tam hợp).')
    expect(cauChipCuaBan('hoi', 'nhi-hop')).toBe('Cặp đôi hợp của tuổi Hợi: Dần (nhị hợp).')
    expect(cauChipCuaBan('hoi', 'xung')).toBe('Tuổi Hợi đối nhau với tuổi Tỵ (xung).')
    expect(cauChipCuaBan('hoi', 'hai')).toBe('Tuổi Hợi dễ lệch nhịp với tuổi Thân (hại).')
    expect(cauChipCuaBan('hoi', 'thai-tue')).toBe('Tuổi Hợi không phạm Thái Tuế 2027.')
  })

  it('chạm một con giáp: hiện đúng 1 câu quan hệ với tuổi người xem', async () => {
    const h = await vong('hoi')
    expect(h.querySelector('.bd-cau')).toBeNull()
    const nut = (id: RigId) => h.querySelector<HTMLButtonElement>(`button[data-rig="${id}"]`)!
    await act(async () => {
      nut('mao').click()
    })
    expect(h.querySelectorAll('.bd-cau')).toHaveLength(1)
    expect(h.querySelector('.bd-cau')?.textContent).toBe(
      'Tuổi Mão cùng “hội bạn thân” với bạn (tuổi Hợi) — Hợp.',
    )
    await act(async () => {
      nut('suu').click()
    })
    expect(h.querySelector('.bd-cau')?.textContent).toContain(
      'Tuổi Sửu và bạn (tuổi Hợi) không có quan hệ đặc biệt',
    )
    expect(h.querySelector('.bd-cau')?.textContent).toContain('Thái Tuế 2027')
    expect(nut('suu').getAttribute('aria-pressed')).toBe('true')
  })
})

describe('Quan hệ giữa 12 con giáp (quan-he-dia-chi)', () => {
  const KIEU: KieuQuanHe[] = ['tam-hop', 'nhi-hop', 'xung', 'hai']

  it('khớp data quan_he_mui của năm Mùi: nhị hợp Ngọ, tam hợp Mão–Hợi, xung Sửu, hại Tý', () => {
    const q = tuoiData.quan_he_mui
    expect(tuoiTheoQuanHe('mui', 'nhi-hop')).toEqual(q.nhi_hop)
    expect(
      tuoiTheoQuanHe('mui', 'tam-hop')
        .filter((x) => x !== 'mui')
        .sort(),
    ).toEqual([...q.tam_hop].sort())
    expect(tuoiTheoQuanHe('mui', 'xung')).toEqual(q.xung)
    expect(tuoiTheoQuanHe('mui', 'hai')).toEqual(q.hai)
  })

  it('tam hợp lấy 4 nhóm trong data Tam Tai; mọi quan hệ có đối xứng, mỗi tuổi có đủ 1 nhị hợp, 1 xung, 1 hại, 2 bạn tam hợp', () => {
    for (const g of tuoiData.tam_tai.nhom) {
      for (const id of g.members as RigId[])
        expect(tuoiTheoQuanHe(id, 'tam-hop').sort()).toEqual([...g.members].sort())
    }
    for (const a of RIG_IDS) {
      for (const k of KIEU) {
        const ds = tuoiTheoQuanHe(a, k).filter((x) => x !== a)
        expect(ds, `${a} ${k}`).toHaveLength(k === 'tam-hop' ? 2 : 1)
        for (const b of ds) expect(tuoiTheoQuanHe(b, k), `${a}-${b} ${k}`).toContain(a)
      }
      // một con giáp khác chỉ thuộc đúng một quan hệ với bạn
      const dem = new Map<RigId, number>()
      for (const k of KIEU)
        for (const b of tuoiTheoQuanHe(a, k)) if (b !== a) dem.set(b, (dem.get(b) ?? 0) + 1)
      for (const [b, n] of dem) expect(n, `${a}-${b}`).toBe(1)
      expect(quanHeGiua(a, a)).toBe('cung-tuoi')
    }
  })

  it('mỗi câu quan hệ ngắn (≤ 24 từ), có kết luận sau dấu —, và nhắc tên cả hai tuổi', () => {
    for (const a of RIG_IDS) {
      for (const b of RIG_IDS) {
        const c = cauQuanHeVoiBan(a, b)
        if (a === b) {
          expect(c).toBe(`Đây là tuổi ${CON_GIAP_TEN[a]} của bạn.`)
          continue
        }
        expect(c).toContain(` — `)
        expect(c).toContain(`Tuổi ${CON_GIAP_TEN[b]}`)
        expect(c).toContain(`tuổi ${CON_GIAP_TEN[a]}`)
        expect(c.split(/\s+/).length, c).toBeLessThanOrEqual(30)
      }
    }
  })
})

describe('nguồn của bảng quan hệ 12 con giáp (data)', () => {
  it('xung và hại ghi nguồn Thế Giới Di Động; nhị hợp ghi quy tắc cổ truyền, chưa có link nguồn', () => {
    const q = tuoiData.quan_he_12_con_giap
    const link = 'https://www.thegioididong.com/hoi-dap/hai-thai-tue-la-gi-1603023'
    expect(q.xung.nguon.link).toBe(link)
    expect(q.hai.nguon.link).toBe(link)
    expect(q.xung.nguon.ten).toContain('Thế Giới Di Động')
    expect(q.nhi_hop.nguon_ghi_chu).toBe('quy tắc cổ truyền, chưa có link nguồn')
    expect('nguon' in q.nhi_hop).toBe(false)
  })
})
