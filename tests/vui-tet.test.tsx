/** @vitest-environment jsdom */
import { existsSync, readFileSync } from 'node:fs'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CAN, CHI, jdFromDate, solarToLunar } from '../src/lib/amlich'
import { DANG_THIEP } from '../src/lib/con-giap-anh'
import { KEY_DA_THU } from '../src/lib/hanh-trinh'
import { CON_GIAP_TEN, RIG_IDS, type RigId } from '../src/lib/rig'
import { tet2027, vuiTet } from '../src/vui-tet/du-lieu'
import { gioBanNgay, lichTheoTuoi, ngayDep, tenNgayDuong } from '../src/vui-tet/lich-tet'
import { KEY_LOC, locHomNay, maNgay, rutLoc } from '../src/vui-tet/loc'
import { tuoiXongDat } from '../src/vui-tet/xong-dat'

const { veSticker, veLoc } = vi.hoisted(() => ({
  veSticker: [] as Array<{ rigId: string; dang: string; chu: string }>,
  veLoc: [] as Array<{ ten: string; cau: string }>,
}))
vi.mock('../src/vui-tet/ve', () => ({
  STICKER_CANH: 1024,
  LOC_W: 1080,
  LOC_H: 1350,
  urlSticker: (id: string, dang: string) => `/sticker/${id}_${dang}.webp`,
  veSticker: async (_c: unknown, o: (typeof veSticker)[number]) => void veSticker.push(o),
  veLoc: async (_c: unknown, o: (typeof veLoc)[number]) => void veLoc.push(o),
}))
vi.mock('../src/components/ConGiapView', () => ({ ConGiapView: () => null }))
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const id = (ten: string) => RIG_IDS.find((r) => CON_GIAP_TEN[r] === ten)!
const ten = (ds: Array<{ id: RigId }>) => ds.map((n) => CON_GIAP_TEN[n.id]).sort().join(' ')
const xep = (s: string) => s.split(' ').filter(Boolean).sort().join(' ')

describe('tuổi xông đất 2027', () => {
  /** Chủ nhà | nên mời | cân nhắc | xung. Đối chiếu bảng tam hợp, lục hợp, xung của xemlicham.com và cuongduyen.vn (26/12/2026). */
  const BANG: Array<[string, string, string, string]> = [
    ['Tý', 'Thìn Thân', '', 'Ngọ'],
    ['Sửu', 'Tỵ Dậu', 'Tý', 'Mùi'],
    ['Dần', 'Ngọ', 'Tuất Hợi', 'Thân'],
    ['Mão', '', 'Hợi Tuất', 'Dậu'],
    ['Thìn', 'Thân Dậu', 'Tý', 'Tuất'],
    ['Tỵ', 'Dậu Thân', '', 'Hợi'],
    ['Ngọ', 'Dần', 'Tuất', 'Tý'],
    ['Mùi', 'Ngọ', 'Mão Hợi', 'Sửu'],
    ['Thân', 'Thìn Tỵ', 'Tý', 'Dần'],
    ['Dậu', 'Tỵ Thìn', '', 'Mão'],
    ['Tuất', 'Dần Ngọ', 'Mão', 'Thìn'],
    ['Hợi', 'Dần', 'Mão', 'Tỵ'],
  ]
  it.each(BANG)('chủ nhà tuổi %s', (chuNha, moi, can, xung) => {
    const k = tuoiXongDat(id(chuNha))
    expect(ten(k.nenMoi)).toBe(xep(moi))
    expect(ten(k.canNhac)).toBe(xep(can))
    expect(ten(k.nenTranh)).toBe([...new Set(['Sửu', 'Mùi', xung])].sort().join(' '))
    for (const n of [...k.nenMoi, ...k.canNhac]) {
      expect(n.nam).toHaveLength(5)
      for (const nam of n.nam) expect(CHI[(nam + 8) % 12]).toBe(n.ten)
    }
  })
})

describe('lịch Tết 2027', () => {
  const ds = tet2027.lich.ngay
  it('đủ mùng 1 tới Rằm, ngày dương và can chi khớp thuật toán âm lịch của web', () => {
    expect(ds.map((n) => n.am)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1))
    for (const n of ds) {
      const [y, m, d] = n.duong.split('-').map(Number)
      expect(solarToLunar(d, m, y)).toMatchObject({ day: n.am, month: 1, year: 2027 })
      const jd = jdFromDate(d, m, y)
      expect(n.can_chi).toBe(`${CAN[(jd + 9) % 10]} ${CHI[(jd + 1) % 12]}`)
    }
    expect(tenNgayDuong(ds[0].duong)).toBe('Thứ Bảy 6/2')
  })
  it('hoàng đạo và giờ hoàng đạo khớp quy tắc theo chi', () => {
    // Tháng Giêng khởi Thanh Long ở Tý; hoàng đạo ở các vị trí 0, 1, 4, 5, 7, 10
    const HD = [0, 1, 4, 5, 7, 10]
    for (const n of ds) {
      const c = CHI.indexOf(n.can_chi.split(' ')[1] as (typeof CHI)[number])
      expect(n.hoang_dao, String(n.am)).toBe(HD.includes(c))
      const dau = [8, 10, 0, 2, 4, 6][c % 6] // giờ Thanh Long theo chi ngày
      const gio = CHI.filter((_, i) => HD.includes((i - dau + 12) % 12))
      expect(n.gio).toEqual(gio)
    }
  })
  it('hướng Hỷ thần, Tài thần chỉ phụ thuộc can; Tam Nương 3, 7, 13 và Nguyệt Kỵ 5, 14', () => {
    const theoCan = new Map<string, string>()
    for (const n of ds) {
      const can = n.can_chi.split(' ')[0]
      const h = `${n.hy_than}|${n.tai_than}`
      expect(theoCan.get(can) ?? h).toBe(h)
      theoCan.set(can, h)
    }
    expect(ds.filter((n) => n.kieng === 'Tam Nương').map((n) => n.am)).toEqual([3, 7, 13])
    expect(ds.filter((n) => n.kieng === 'Nguyệt Kỵ').map((n) => n.am)).toEqual([5, 14])
  })
  it('mọi tuổi có 3 ngày đẹp, không ngày nào xung tuổi hay kiêng', () => {
    for (const r of RIG_IDS) {
      const dep = ngayDep(lichTheoTuoi(r))
      expect(dep.length, r).toBe(3)
      for (const n of dep) expect(n.hoang_dao && !n.xung && !n.kieng).toBe(true)
    }
    expect(gioBanNgay(['Tý', 'Mão', 'Thìn', 'Tuất', 'Hợi'])).toEqual(['5–7h', '7–9h', '19–21h'])
  })
})

describe('dữ liệu sticker và lộc', () => {
  it('đủ 60 hình có logo, mỗi hình dưới 120 KB', () => {
    for (const r of RIG_IDS)
      for (const d of DANG_THIEP) {
        const f = `public/sticker/${r}_${d.id}.webp`
        expect(existsSync(f), f).toBe(true)
        expect(readFileSync(f).length, f).toBeLessThan(120 * 1024)
      }
  })
  it('câu lộc không trùng, gọn, không phán xấu', () => {
    const cau = vuiTet.loc.map((l) => l.cau)
    expect(new Set(cau).size).toBe(cau.length)
    expect(cau.length).toBeGreaterThanOrEqual(30)
    for (const c of cau) {
      expect(c.length, c).toBeLessThanOrEqual(60)
      expect(c).not.toMatch(/xui|hạn|xấu|đen đủi/i)
    }
  })
})

let root: Root | null = null
let host: HTMLDivElement
async function ve(duong: string) {
  const { default: App } = await import('../src/App')
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () =>
    root!.render(
      <MemoryRouter initialEntries={[duong]}>
        <App />
      </MemoryRouter>,
    ),
  )
  return host
}
const nut = (chu: string) => [...host.querySelectorAll<HTMLElement>('a, button')].find((e) => e.textContent?.trim() === chu)!
const bam = (e: HTMLElement) => act(async () => e.click())

/** Bộ nhớ giả: Node 25 trở lên có sẵn localStorage rỗng, che mất localStorage của jsdom. */
class KhoGia {
  [khoa: string]: unknown
  getItem(k: string) {
    return Object.hasOwn(this, k) ? this[k] : null
  }
  setItem(k: string, v: string) {
    this[k] = String(v)
  }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', new KhoGia())
  sessionStorage.clear()
  window.scrollTo = () => {}
  HTMLCanvasElement.prototype.toBlob = function (cb: BlobCallback, kieu?: string) {
    cb(new Blob(['x'], { type: kieu }))
  }
  URL.createObjectURL = () => 'blob:x'
  URL.revokeObjectURL = () => {}
  veSticker.length = 0
  veLoc.length = 0
})
afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  vi.useRealTimers()
})

describe('các trang vui Tết', () => {
  it('sticker: chọn con giáp, đổi dáng thì đổi câu theo dáng; đã chọn câu thì giữ câu', async () => {
    await ve('/sticker')
    await bam(nut('Mão'))
    expect(host.querySelector('h1')?.textContent).toBe('Sticker tuổi Mão')
    expect(veSticker.at(-1)).toMatchObject({ rigId: 'mao', dang: 'nhun_mung', chu: 'Phát tài nha!' })
    await bam(host.querySelector<HTMLElement>('[aria-label="Cầm lì xì"]')!)
    expect(veSticker.at(-1)).toMatchObject({ dang: 'li_xi', chu: 'Lì xì đâu ạ?' })
    await bam(nut('Tuổi Mão đây!'))
    await bam(host.querySelector<HTMLElement>('[aria-label="Cúi chào"]')!)
    expect(veSticker.at(-1)).toMatchObject({ dang: 'cui_chao', chu: 'Tuổi Mão đây!' })
    await bam(nut('Không chữ'))
    expect(veSticker.at(-1)?.chu).toBe('')
    expect(nut('Gửi sticker').hasAttribute('disabled')).toBe(false)
    expect(host.querySelector('a[download]')?.getAttribute('download')).toMatch(/\.png$/)
  })

  it('giap lạ thì về bước chọn con giáp', async () => {
    for (const [d, h1] of [
      ['/sticker?giap=meo', 'Bạn muốn sticker con gì?'],
      ['/xong-dat?giap=x', 'Chủ nhà tuổi gì?'],
      ['/lich-tet?giap=', 'Bạn tuổi gì?'],
    ]) {
      await ve(d)
      expect(host.querySelector('h1')?.textContent).toBe(h1)
      expect(host.querySelectorAll('.zodiac-tile')).toHaveLength(12)
      act(() => root!.unmount())
    }
  })

  it('xông đất và lịch Tết có dòng tham khảo; tuổi Mão không có tuổi thật hợp thì nói rõ', async () => {
    await ve('/xong-dat?giap=mao')
    expect(host.textContent).toContain('Năm nay chưa có tuổi thật hợp')
    expect(host.textContent).toContain('không phải lời khuyên')
    act(() => root!.unmount())
    await ve('/lich-tet?giap=mao')
    expect(host.querySelectorAll('.lc-ngay')).toHaveLength(10)
    await bam(nut('Xem tiếp tới Rằm tháng Giêng'))
    expect(host.querySelectorAll('.lc-ngay')).toHaveLength(15)
    expect(host.textContent).toContain('không phải lời khuyên')
  })
})

describe('rút lộc', () => {
  it('mỗi ngày một câu: mở lại trong ngày thấy câu cũ, hôm sau rút được câu khác', () => {
    const t1 = new Date('2027-01-10T08:00:00+07:00')
    const a = rutLoc(t1, () => 0.5)
    expect(locHomNay(new Date('2027-01-10T23:30:00+07:00'))).toEqual(a)
    const t2 = new Date('2027-01-11T00:30:00+07:00')
    expect(maNgay(t2)).toBe('2027-01-11')
    expect(locHomNay(t2)).toBeNull()
    expect(rutLoc(t2, () => 0.5).so).not.toBe(a.so)
    localStorage.setItem(KEY_LOC, '{hỏng')
    expect(locHomNay(t2)).toBeNull()
  })

  it('bấm rút thì ra thẻ lộc; máy chỉ nhớ ngày, số câu, con giáp', async () => {
    vi.useFakeTimers()
    await ve('/rut-loc')
    await bam(nut('Rút lộc hôm nay'))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(800)
    })
    expect(host.querySelector('h1')?.textContent).toBe('Lộc hôm nay của bạn')
    expect(veLoc).toHaveLength(1)
    expect(Object.keys(localStorage).sort()).toEqual([KEY_DA_THU, KEY_LOC].sort())
    expect(Object.keys(JSON.parse(localStorage.getItem(KEY_LOC)!)).sort()).toEqual(['ngay', 'rigId', 'so'])
  })
})

describe('đếm riêng gửi và tải (GA)', () => {
  it.each([
    ['/sticker?giap=mao', 'Gửi sticker', 'gui_sticker', 'tai_sticker'],
    ['/rut-loc', 'Gửi lộc cho người thân', 'gui_loc', 'tai_anh_loc'],
  ])('%s: %s → %s, Tải ảnh về → %s', async (duong, nutGui, suKienGui, suKienTai) => {
    const ga = await import('../src/lib/ga')
    const gui = vi.spyOn(ga, 'guiSuKien')
    rutLoc()
    await ve(duong)
    await act(async () => new Promise((r) => setTimeout(r, 50)))
    for (const chu of [nutGui, 'Tải ảnh về'])
      await act(async () =>
        [...document.querySelectorAll<HTMLElement>('button')].find((b) => b.textContent === chu)!.click(),
      )
    expect(gui.mock.calls.map((c) => c[0]).filter((t) => /gui_|tai_/.test(t))).toEqual([suKienGui, suKienTai])
    gui.mockRestore()
  })
})
