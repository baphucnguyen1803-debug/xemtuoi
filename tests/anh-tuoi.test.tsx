/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { ManAnhTuoi } from '../src/screens/ManAnhTuoi'
import { ManKetQua } from '../src/screens/ManKetQua'
import { duLieuAnhTuoi } from '../src/anh-tuoi/du-lieu-anh-tuoi'
import { lunarYearFromBirth, rigIdFromLunarYear } from '../src/lib/amlich'
import { CON_GIAP_TEN, RIG_IDS } from '../src/lib/rig'
import { saoChieuMenh, type GioiTinh } from '../src/lib/sao-chieu-menh'
import { danhGiaTamTai } from '../src/lib/tam-tai'
import { danhGiaThaiTue2027 } from '../src/lib/thai-tue'
import { mauHopTheoNamAm } from '../src/lib/menh-mau'
import { tuoiMu } from '../src/lib/amlich'

const lanVe: Array<{ ten: string; sao: Array<{ gioi: string; ten: string }> }> = []
/** địa chỉ blob → tên đã vẽ vào ảnh đó */
const urlTen = new Map<string, string>()

vi.mock('../src/anh-tuoi/veAnhTuoi', () => ({
  ANH_TUOI_W: 1080,
  ANH_TUOI_H: 1920,
  TEN_TOI_DA: 30,
  veAnhTuoi: async (canvas: HTMLCanvasElement, d: { ten: string; sao: Array<{ gioi: string; ten: string }> }) => {
    lanVe.push({ ten: d.ten, sao: d.sao })
    canvas.dataset.ten = d.ten
    canvas.width = 1080
    canvas.height = 1920
  },
}))

vi.mock('../src/thiep/veThiep', () => ({
  canvasToJpegBlob: async (canvas: HTMLCanvasElement) =>
    Object.assign(new Blob(['jpeg'], { type: 'image/jpeg' }), { ten: canvas.dataset.ten ?? '' }),
  canvasToJpegDataUrl: () => 'data:image/jpeg;base64,xx',
}))

vi.mock('../src/components/ConGiapView', () => ({ ConGiapView: () => null }))

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | null = null
let host: HTMLDivElement | null = null
let viTri = ''

function Do() {
  const l = useLocation()
  viTri = l.pathname + l.search + l.hash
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
          <Route path="/anh-tuoi" element={<ManAnhTuoi />} />
        </Routes>
      </MemoryRouter>,
    )
  })
  return host
}

const cho = (ms: number) =>
  act(async () => {
    await new Promise((r) => setTimeout(r, ms))
  })

beforeEach(() => {
  lanVe.length = 0
  sessionStorage.clear()
  localStorage?.clear?.()
  if (!('createObjectURL' in URL))
    (URL as unknown as { createObjectURL: () => string }).createObjectURL = () => 'blob:x'
  // địa chỉ ảnh ghi kèm tên đã vẽ vào ảnh, để biết file tải về mang tên nào
  urlTen.clear()
  URL.createObjectURL = (b: Blob) => {
    const u = `blob:anh-tuoi/${urlTen.size + 1}`
    urlTen.set(u, (b as Blob & { ten?: string }).ten ?? '')
    return u
  }
  URL.revokeObjectURL = () => {}
})

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
})

/** Mỗi tuổi một năm âm liên tiếp 1990–2001 (đủ 12 con giáp). */
const NAM_12 = Array.from({ length: 12 }, (_, i) => 1990 + i)

const chinhTa = (t: string) => t.normalize('NFC')

describe('dữ liệu ảnh khớp trang kết quả: 12 tuổi × nam/nữ', () => {
  for (const nam of NAM_12) {
    for (const gioi of ['nam', 'nu'] as GioiTinh[]) {
      const namAm = lunarYearFromBirth({ solarYear: nam, beforeTet: false })
      const rig = rigIdFromLunarYear(namAm)
      it(`${nam} ${CON_GIAP_TEN[rig]} ${gioi}`, async () => {
        const d = duLieuAnhTuoi({ ten: '', namAm, gioi })
        const sao = saoChieuMenh(tuoiMu(namAm, 2027), gioi)
        const tt = danhGiaThaiTue2027(rig)
        const tam = danhGiaTamTai(rig, 2027)
        const mau = mauHopTheoNamAm(namAm)
        const h = await ve(`/ket-qua?nam=${nam}&gioi=${gioi}&truocTet=0`)
        const chu = chinhTa(h.textContent ?? '')

        expect(d.rigId).toBe(rig)
        expect(chu).toContain(`Tuổi ${CON_GIAP_TEN[rig]} · ${d.canChi} ${d.namAm}`)
        expect(d.sao.map((s) => s.ten)).toEqual([sao.ten])
        expect(chu).toContain(sao.ten)
        expect(d.sao[0].muc).toBe(sao.mucDo === 'xau' ? 'luu_y' : sao.mucDo)
        // Thái Tuế: chữ trên ảnh là chữ trên trang, bỏ phần ngoặc và đổi "và" thành dấu phẩy
        const tomTat = chinhTa(tt.tomTat)
          .replace(/\s*\(.*\)$/, '')
          .replace(' và ', ', ')
        if (tt.phamPhoBien) expect(d.thaiTue.ten).toBe(tomTat)
        else if (tt.phamTheoVtc) expect(d.thaiTue.ten).toBe('Nguồn khác nhau')
        else expect(d.thaiTue.ten).toBe('Không phạm')
        expect(d.thaiTue.muc).toBe(tt.mucDo === 'xau' ? 'luu_y' : tt.mucDo)
        expect(chu).toContain(
          tt.phamPhoBien || tt.phamTheoVtc ? (tt.quanHe ?? '').replace(/\s*\(.*\)$/, '') : 'Không phạm',
        )
        // Tam Tai
        expect(d.tamTai.gap).toBe(tam.gapTamTai)
        expect(d.tamTai.nam).toEqual(tam.namTamTai ? [...tam.namTamTai] : [])
        expect(chu).toContain(tam.gapTamTai ? 'Đang trong chu kỳ' : 'Không gặp năm này')
        // Mệnh và màu
        expect(d.menh.ten).toBe(chinhTa(mau.menhTen))
        expect(chu).toContain(chinhTa(mau.menhTen))
        expect(d.mau.banMenh).toEqual(mau.banMenh)
        expect(d.mau.tuongSinh).toEqual(mau.tuongSinh)
        for (const m of [...mau.banMenh, ...mau.tuongSinh]) expect(chu).toContain(m)
        expect(d.tuoiMu).toBe(tuoiMu(namAm, 2027))
      })
    }
  }

  it('đủ 12 con giáp trong bộ năm kiểm', () => {
    const ids = new Set(
      NAM_12.map((n) => rigIdFromLunarYear(lunarYearFromBirth({ solarYear: n, beforeTet: false }))),
    )
    expect(ids.size).toBe(RIG_IDS.length)
  })
})

describe('trang /anh-tuoi', () => {
  const DUONG = '/anh-tuoi?nam=1995&gioi=nam&truocTet=0'

  it('tham số sai thì hiện LinkKetQuaSai', async () => {
    for (const p of [
      '/anh-tuoi',
      '/anh-tuoi?nam=abc&gioi=nam',
      '/anh-tuoi?nam=2050&gioi=nu',
      '/anh-tuoi?gioi=nam',
    ]) {
      act(() => root?.unmount())
      host?.remove()
      const h = await ve(p)
      expect(h.querySelector('[role="alert"]'), p).toBeTruthy()
      expect(h.querySelector('input'), p).toBeNull()
    }
  })

  it('chưa chọn giới tính: vẫn vào được, ảnh ghi sao của cả nam và nữ; chọn xong thì chỉ còn 1 sao, công tắc vẫn ở đó', async () => {
    const h = await ve('/anh-tuoi?nam=1987&truocTet=0&amLich=1')
    await cho(400)
    expect(h.querySelector('.kq-gioi')).toBeTruthy()
    expect(lanVe.at(-1)?.sao.map((s) => `${s.gioi} ${s.ten}`)).toEqual(['Nam Thái Dương', 'Nữ Thổ Tú'])
    await act(async () => {
      ;[...h.querySelectorAll('button')].find((b) => b.textContent === 'Nữ')!.click()
    })
    await cho(400)
    expect(lanVe.at(-1)?.sao.map((s) => s.ten)).toEqual(['Thổ Tú'])
    expect(h.querySelector('.kq-gioi')).toBeTruthy()
  })

  it('đã chọn giới tính ở trang kết quả thì không hỏi lại', async () => {
    const h = await ve(DUONG)
    expect(h.querySelector('.kq-gioi')).toBeNull()
  })

  it('nhận cùng tham số với /ket-qua: truocTet, thang3, khongNho đổi năm âm', async () => {
    await ve('/anh-tuoi?nam=1995&gioi=nu&truocTet=1')
    await cho(400)
    expect(lanVe.at(-1)).toBeTruthy()
    const dau = duLieuAnhTuoi({ ten: '', namAm: 1994, gioi: 'nu' })
    expect(dau.rigId).toBe('tuat')
    for (const q of ['thang3=1', 'khongNho=1']) {
      act(() => root?.unmount())
      host?.remove()
      const h = await ve(`/anh-tuoi?nam=1995&gioi=nu&truocTet=1&${q}`)
      expect(h.querySelector('input')).toBeTruthy()
    }
  })

  it('ô tên tối đa 30 ký tự, nhãn hiện sẵn; để trống thì ảnh ghi "Bạn" (tên rỗng gửi cho hàm vẽ)', async () => {
    const h = await ve(DUONG)
    const o = h.querySelector<HTMLInputElement>('#ten-anh-tuoi')!
    expect(h.querySelector('label[for="ten-anh-tuoi"]')?.textContent).toBe('Tên của bạn')
    expect(o.maxLength).toBe(30)
    expect(h.textContent).toContain('Để trống thì ảnh ghi “Bạn”')
    await cho(400)
    expect(lanVe.at(-1)?.ten).toBe('')
  })

  it('vẽ lại sau khi ngừng gõ 300ms, không vẽ giữa chừng', async () => {
    const h = await ve(DUONG)
    await cho(400)
    const luc = lanVe.length
    const o = h.querySelector<HTMLInputElement>('#ten-anh-tuoi')!
    const go = async (v: string) => {
      await act(async () => {
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
        set.call(o, v)
        o.dispatchEvent(new Event('input', { bubbles: true }))
      })
    }
    await go('H')
    await cho(100)
    await go('Hồ')
    await cho(100)
    await go('Hồng Phúc')
    await cho(150)
    expect(lanVe.length).toBe(luc) // chưa đủ 300ms từ lần gõ cuối
    await cho(400)
    expect(lanVe.length).toBe(luc + 1)
    expect(lanVe.at(-1)?.ten).toBe('Hồng Phúc')
  })

  it('nút chính Gửi ảnh, nút phụ Tải ảnh về cùng hàng, rồi nút cam mở fanpage', async () => {
    const h = await ve(DUONG)
    await cho(400)
    expect([...h.querySelectorAll('.btn-primary')].map((b) => b.textContent)).toEqual(['Gửi ảnh'])
    expect([...h.querySelectorAll('.vt-nut button')].map((b) => b.textContent)).toEqual(['Gửi ảnh', 'Tải ảnh về'])
    const sau = [...h.querySelectorAll('a.btn-secondary')].map((a) => a.textContent)
    expect(sau).toEqual(['Quay lại', 'Xem cả 6 mục'])
    const dl = h.querySelector<HTMLAnchorElement>('a[download]')!
    expect(dl.getAttribute('download')).toBe('ho-so-tuoi-2027.jpg')
    // Nút gửi nằm trước lời mời theo dõi kênh
    const nut = h.querySelector('.btn-primary')!
    const kenh = h.querySelector('.btn-kenh')!
    expect(kenh.textContent).toBe('Mở fanpage Facebook')
    expect(nut.compareDocumentPosition(kenh) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('Android/desktop: Tải ảnh về tải file ho-so-tuoi-2027.jpg', async () => {
    const h = await ve(DUONG)
    await cho(400)
    const dl = h.querySelector<HTMLAnchorElement>('a[download]')!
    let tai = ''
    dl.click = function (this: HTMLAnchorElement) {
      tai = `${this.download}|${this.href}`
    }
    await act(async () => {
      h.querySelector<HTMLButtonElement>('.btn-primary')!.click()
    })
    expect(tai).toMatch(/^ho-so-tuoi-2027\.jpg\|blob:anh-tuoi\/\d+$/)
    expect(urlTen.get(tai.split('|')[1])).toBe('')
  })

  it('gõ tên rồi bấm Tải ngay: nút khoá từ phím đầu, không bao giờ tải ảnh mang tên cũ', async () => {
    // (veAnhTuoi giả vẽ tức thì; khoá phải đến từ so sánh tên đang gõ với tên đã vẽ)
    const h = await ve(DUONG)
    await cho(400)
    const o = h.querySelector<HTMLInputElement>('#ten-anh-tuoi')!
    const nut = () => h.querySelector<HTMLButtonElement>('.vt-nut .btn-secondary')!
    const gui = () => h.querySelector<HTMLButtonElement>('.vt-nut .btn-primary')!
    const dl = h.querySelector<HTMLAnchorElement>('a[download]')!
    const tai: string[] = []
    dl.click = function (this: HTMLAnchorElement) {
      tai.push(this.getAttribute('href') ?? '')
    }
    const go = async (v: string) => {
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(o, v)
        o.dispatchEvent(new Event('input', { bubbles: true }))
      })
    }
    expect(nut().disabled).toBe(false)
    expect(nut().textContent).toBe('Tải ảnh về')
    // phím đầu tiên: khoá ngay, trước cả mốc 300ms
    await go('H')
    expect(nut().disabled).toBe(true)
    expect(gui().disabled).toBe(true)
    expect(gui().textContent).toBe('Đang chuẩn bị ảnh…')
    await act(async () => {
      nut().click()
      gui().click()
    })
    expect(tai).toEqual([])
    await go('Hồng Phúc')
    await cho(150)
    expect(nut().disabled).toBe(true)
    // ảnh mới xong: mở lại, và file tải về là ảnh mới
    await cho(600)
    expect(nut().disabled).toBe(false)
    expect(nut().textContent).toBe('Tải ảnh về')
    await act(async () => {
      nut().click()
    })
    expect(tai.map((u) => urlTen.get(u))).toEqual(['Hồng Phúc'])
    // gõ thêm một chữ: lại khoá; không có lần tải nào mang tên cũ
    await go('Hồng Phúc A')
    expect(nut().disabled).toBe(true)
    await act(async () => {
      nut().click()
      gui().click()
    })
    expect(tai).toHaveLength(1)
    await cho(600)
    expect(nut().disabled).toBe(false)
    await act(async () => {
      nut().click()
    })
    expect(urlTen.get(tai.at(-1)!)).toBe('Hồng Phúc A')
  })

  it('gõ rồi xoá về đúng tên cũ trong 300ms: nút mở lại ngay với ảnh cũ', async () => {
    const h = await ve(DUONG)
    await cho(400)
    const o = h.querySelector<HTMLInputElement>('#ten-anh-tuoi')!
    const go = async (v: string) => {
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(o, v)
        o.dispatchEvent(new Event('input', { bubbles: true }))
      })
    }
    await go('X')
    expect(h.querySelector<HTMLButtonElement>('.btn-primary')!.disabled).toBe(true)
    await go('')
    expect(h.querySelector<HTMLButtonElement>('.btn-primary')!.disabled).toBe(false)
  })

  it('lời kèm khi chia sẻ: "Hồ sơ tuổi 2027 của tôi. Xem tuổi của bạn tại: <siteUrl>", kèm nguồn anh_tuoi', async () => {
    const { textChiaSeAnhTuoi } = await import('../src/lib/chia-se')
    const { siteUrl } = await import('../src/lib/duong-dan')
    expect(textChiaSeAnhTuoi()).toBe(`Hồ sơ tuổi 2027 của tôi. Xem tuổi của bạn tại: ${siteUrl()}/?utm_source=anh_tuoi&utm_medium=share&utm_campaign=tet2027`)
  })

  it('Tên không lên URL, sessionStorage, localStorage hay cookie', async () => {
    const h = await ve(DUONG)
    const ten = 'Nguyễn Thị Hồng Phúc Bí Mật'
    const o = h.querySelector<HTMLInputElement>('#ten-anh-tuoi')!
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(o, ten)
      o.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await cho(500)
    expect(lanVe.at(-1)?.ten).toBe(ten)
    const mon = encodeURIComponent(ten)
    expect(viTri).not.toContain('Bí Mật')
    expect(viTri).not.toContain(mon)
    expect(window.location.href).not.toContain('Bí')
    expect(JSON.stringify({ ...sessionStorage })).not.toContain('Bí Mật')
    expect(JSON.stringify({ ...(localStorage ?? {}) })).not.toContain('Bí Mật')
    expect(document.cookie).not.toContain('Bí')
    for (const a of h.querySelectorAll('a[href]')) expect(a.getAttribute('href')).not.toContain('Bí')
  })
})

describe('trang kết quả: thanh dính đáy', () => {
  it('có "Tải ảnh tuổi của tôi" (chính) trỏ /anh-tuoi giữ tham số, và "Làm thiệp Tết" (phụ)', async () => {
    const h = await ve('/ket-qua?nam=1995&gioi=nam&truocTet=0&thang3=0')
    const bar = h.querySelector('.sticky-cta')!
    const chinh = bar.querySelector<HTMLAnchorElement>('.btn-primary')!
    expect(chinh.textContent).toBe('Tải ảnh tuổi của tôi')
    expect(chinh.getAttribute('href')).toBe('/anh-tuoi?nam=1995&gioi=nam&truocTet=0&thang3=0')
    expect(bar.querySelector('.btn-secondary')?.textContent).toBe('Làm thiệp Tết')
  })
})
