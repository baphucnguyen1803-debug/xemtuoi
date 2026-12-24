/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { readFileSync } from 'node:fs'
import { BanDungODau } from '../src/components/BanDungODau'
import { CachTinhPage } from '../src/pages/CachTinhPage'
import { CON_GIAP_TEN, RIG_IDS, type RigId } from '../src/lib/rig'
import { quanHeVoiMui } from '../src/lib/quan-he-mui'
import { tuoiData } from '../src/lib/tuoi-data'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | null = null
let host: HTMLDivElement | null = null
const goc = window.matchMedia

function giamChuyenDong(bat: boolean) {
  window.matchMedia = ((q: string) => ({
    matches: bat && q.includes('prefers-reduced-motion'),
    media: q,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

beforeEach(() => giamChuyenDong(false))
afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  window.matchMedia = goc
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

/** Kỳ vọng độc lập, đọc thẳng từ data quan_he_mui + thai_tue_2027. */
function kyVong(id: RigId): { cum: string; nhan: string; kieu: string } {
  const q = tuoiData.quan_he_mui
  if (id === 'mui') return { cum: 'cùng tuổi với năm Dê', nhan: 'Lưu ý', kieu: 'cung-nam' }
  if ((q.tam_hop as string[]).includes(id)) return { cum: 'hội bạn thân', nhan: 'Tốt', kieu: 'tam-hop' }
  if ((q.nhi_hop as string[]).includes(id)) return { cum: 'cặp đôi hợp nhau', nhan: 'Tốt', kieu: 'nhi-hop' }
  if ((q.xung as string[]).includes(id)) return { cum: 'đối nhau', nhan: 'Lưu ý', kieu: 'doi-dien' }
  if ((q.hai as string[]).includes(id)) return { cum: 'lệch nhịp', nhan: 'Lưu ý', kieu: 'lech-nhip' }
  const t = tuoiData.thai_tue_2027
  if ((t.pho_bien as string[]).includes(id)) return { cum: 'Thái Tuế', nhan: 'Lưu ý', kieu: 'thai-tue' }
  if ((t.vtc_them as string[]).includes(id)) return { cum: 'chưa thống nhất', nhan: 'Trung bình', kieu: 'thai-tue' }
  return { cum: 'không có quan hệ đặc biệt', nhan: 'Trung bình', kieu: 'binh-thuong' }
}

describe('Đợt B: 12 tuổi × 3 bước', () => {
  for (const id of RIG_IDS) {
    it(`tuổi ${CON_GIAP_TEN[id]}: đủ 3 bước, thẻ quan hệ khớp data quan_he_mui`, async () => {
      const h = await dung(<BanDungODau rigId={id} />)
      // Bước 1: 12 con giáp, Dê nổi bật
      expect(h.textContent).toContain('Bước 1/3')
      expect(h.querySelectorAll('.bd-muc').length).toBe(12)
      expect(h.querySelectorAll('.bd-sang').length).toBe(1)
      // Bước 2: đúng con giáp của người xem
      await bam(h, 'Tiếp')
      expect(h.textContent).toContain('Bước 2/3')
      expect(h.textContent).toContain(`Bạn tuổi ${CON_GIAP_TEN[id]}`)
      if (id !== 'mui') expect(h.querySelectorAll('.bd-ban').length).toBe(1)
      // Bước 3: thẻ quan hệ
      await bam(h, 'Tiếp')
      expect(h.textContent).toContain('Bước 3/3')
      const kv = kyVong(id)
      const the = h.querySelector('.bd-the')!
      expect(the.textContent, id).toContain(kv.cum)
      expect(the.textContent, id).toContain(kv.nhan)
      // quan hệ trong lib trùng quan_he_mui
      const loai = quanHeVoiMui(id)
      const q = tuoiData.quan_he_mui
      if (loai === 'nhi_hop') expect(q.nhi_hop).toContain(id)
      if (loai === 'tam_hop') expect(q.tam_hop).toContain(id)
      if (loai === 'xung') expect(q.xung).toContain(id)
      if (loai === 'hai') expect(q.hai).toContain(id)
      // hình minh hoạ theo kiểu
      if (kv.kieu === 'tam-hop') expect(h.querySelectorAll('.bd-ruybang .bd-hinh-lon').length).toBe(3)
      if (kv.kieu === 'doi-dien') expect(h.querySelector('.bd-doidien')).toBeTruthy()
      // có ít nhất một nút Định nghĩa (icon Info) khi có thuật ngữ (trừ tuổi bình thường)
      const coDn = the.querySelectorAll('button.la-gi-nut[aria-label^="Định nghĩa: "]').length > 0
      expect(coDn, id).toBe(kv.kieu !== 'binh-thuong')
      // Xem cả vòng: chạm đủ 12 con giáp đều ra đúng một câu nói về quan hệ với tuổi của bạn
      await bam(h, 'Xem cả vòng')
      for (const j of RIG_IDS) {
        const nut = h.querySelector(`button[aria-label^="Tuổi ${CON_GIAP_TEN[j]}"]`) as HTMLButtonElement
        await act(async () => {
          nut.click()
        })
        expect(h.querySelectorAll('.bd-cau').length, `${id}→${j}`).toBe(1)
        const cau = h.querySelector('.bd-cau')!.textContent!
        if (j === id) expect(cau).toContain('Đây là tuổi')
        else {
          expect(cau, `${id}→${j}`).toContain(`Tuổi ${CON_GIAP_TEN[j]}`)
          expect(cau).toContain(`tuổi ${CON_GIAP_TEN[id]}`)
        }
      }
    })
  }
})

describe('Đợt B: giảm chuyển động', () => {
  it('hiện thẳng số cuối, không chờ đếm; CSS tắt animation trong .bd và .ct', async () => {
    giamChuyenDong(true)
    const h = await dung(
      <MemoryRouter initialEntries={['/cach-tinh?nam=1995&gioi=nam']}>
        <CachTinhPage />
      </MemoryRouter>,
    )
    // Không cần chờ: phép tính và vòng sao hiện ngay, không ở trạng thái ẩn
    expect(h.textContent).toContain('2027 − 1995 + 1 = 33 tuổi mụ')
    expect(h.querySelector('.ct-cho')).toBeNull()
    expect(h.querySelector('.ct-chay')).toBeTruthy()
    const css = readFileSync('src/styles/global.css', 'utf8')
    const kh = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)', css.indexOf('/* ——— "Bạn đứng ở đâu')))
    expect(kh).toMatch(/\.bd \*/)
    expect(kh).toMatch(/\.ct \*/)
    expect(kh).toContain('animation: none !important')
  })

  it('câu chuyện 3 bước vẫn đủ nội dung khi giảm chuyển động', async () => {
    giamChuyenDong(true)
    const h = await dung(<BanDungODau rigId="ngo" />)
    await bam(h, 'Tiếp')
    await bam(h, 'Tiếp')
    expect(h.querySelector('.bd-the')?.textContent).toContain('cặp đôi hợp nhau')
  })
})

describe('Đợt B: số liệu trang Cách tính', () => {
  async function trang(query: string) {
    return dung(
      <MemoryRouter initialEntries={[`/cach-tinh?${query}`]}>
        <CachTinhPage />
      </MemoryRouter>,
    )
  }
  const khongLinkNguon = (h: HTMLElement) => {
    expect(h.querySelectorAll('a[href^="http"]').length).toBe(0)
    expect(h.textContent).not.toContain('Xem Lịch Âm (xemlicham.com)')
    expect(h.textContent).not.toMatch(/https?:\/\//)
    // chỉ link nội bộ
    for (const a of h.querySelectorAll('a')) expect(a.getAttribute('href')?.startsWith('/')).toBe(true)
  }

  it('1995 nam: Ất Hợi, 33 tuổi mụ, dư 6 → Vân Hớn, Sơn Đầu Hoả… theo bảng 60', async () => {
    giamChuyenDong(true)
    const h = await trang('nam=1995&gioi=nam')
    const t = h.textContent!
    expect(t).toContain('Bạn sinh năm 1995, từ mùng 1 Tết: tuổi Hợi.')
    expect(t).toContain('2027 − 1995 + 1 = 33 tuổi mụ')
    expect(t).toContain('33 chia 9 dư 6')
    expect(t).toContain('Vòng sao của nam (bạn): Vân Hớn')
    expect(h.querySelectorAll('.ct-vong').length).toBe(1)
    expect(t).toContain('Can chi: Ất Hợi')
    expect(t).toContain('Mệnh: Sơn Đầu Hoả')
    expect(t).toContain('Nguồn khác nhau ở tuổi Thìn')
    // chỉ nhóm của Hợi (Hợi-Mão-Mùi): Tỵ 2025, Ngọ 2026, Mùi 2027; 3 nhóm còn lại ẩn
    expect(t).toContain('Tam Tai 2025–2027')
    expect(t).not.toContain('2028–2030')
    expect(h.querySelectorAll('.ct-nam-tt').length).toBe(3)
    expect([...h.querySelectorAll('#tam-tai .ct-nam')].map((e) => e.textContent)).toEqual(['Tỵ2025', 'Ngọ2026', 'Mùi2027'])
    expect(h.querySelector('.ct-nam-xem')?.className).toContain('ct-nam-tt')
    expect(h.querySelector('.ct-nam-xem')?.textContent).toContain('2027')
    khongLinkNguon(h)
  })

  it('1990 nữ: Canh Ngọ, 38 tuổi mụ, dư 2 → Vân Hớn (bảng nữ), Lộ Bàng Thổ', async () => {
    giamChuyenDong(true)
    const h = await trang('nam=1990&gioi=nu')
    const t = h.textContent!
    expect(t).toContain('Bạn sinh năm 1990, từ mùng 1 Tết: tuổi Ngọ.')
    expect(t).toContain('2027 − 1990 + 1 = 38 tuổi mụ')
    expect(t).toContain('38 chia 9 dư 2')
    expect(t).toContain('Vòng sao của nữ (bạn): Vân Hớn')
    expect(t).not.toContain('Vòng sao của nam')
    expect(t).toContain('Can chi: Canh Ngọ')
    expect(t).toContain('Mệnh: Lộ Bàng Thổ')
    // Ngọ thuộc nhóm Dần-Ngọ-Tuất: Tam Tai 2028–2030, không rơi vào 2027
    expect(t).toContain('Tam Tai 2028–2030')
    expect(t).not.toContain('Tam Tai 2025–2027')
    expect(h.querySelector('.ct-nam-xem')).toBeNull()
    expect(t).toContain('Năm 2027 không nằm trong 3 năm này.')
    khongLinkNguon(h)
  })

  it('1985 sinh trước Tết: tính theo 1984 Giáp Tý, 44 tuổi mụ, dư 8; chưa chọn giới thì hiện cả hai vòng', async () => {
    giamChuyenDong(true)
    const h = await trang('nam=1985&truocTet=1')
    const t = h.textContent!
    expect(t).toContain('Bạn sinh năm 1985, trước mùng 1 Tết: tuổi Tý.')
    expect(t).toContain('2027 − 1984 + 1 = 44 tuổi mụ')
    expect(t).toContain('44 chia 9 dư 8')
    expect(h.querySelectorAll('.ct-vong').length).toBe(2)
    expect(t).toContain('Vòng sao của nam: Thái Âm')
    expect(t).toContain('Vòng sao của nữ: Thái Bạch')
    expect(t).toContain('Can chi: Giáp Tý')
    expect(t).toContain('Mệnh: Hải Trung Kim')
    // hai đầu thanh: năm trước Tết (1984 Giáp Tý) và từ Tết (1985 Ất Sửu); có chấm Bạn
    expect(h.querySelector('.ct-tl-dau')?.textContent).toContain('Giáp Tý')
    expect(h.querySelector('.ct-tl-dau')?.textContent).toContain('Ất Sửu')
    expect(h.querySelectorAll('.ct-ban-cham').length).toBe(1)
    expect(t).toContain('Nguồn khác nhau ở tuổi Thìn')
    khongLinkNguon(h)
  })

  it('không có năm sinh: ví dụ mặc định 1995, vẫn không link nguồn', async () => {
    giamChuyenDong(true)
    const h = await trang('')
    expect(h.textContent).toContain('sinh năm 1995')
    expect(h.textContent).toContain('2027 − 1995 + 1 = 33 tuổi mụ')
    khongLinkNguon(h)
  })

  it('mã nguồn trang Cách tính không gọi layNguon / render nguon', () => {
    for (const f of ['src/pages/CachTinhPage.tsx', 'src/components/CachTinhThe.tsx']) {
      const src = readFileSync(f, 'utf8')
      expect(src, f).not.toMatch(/layNguon|\.nguon\b|NguonDanhSach|NguonButton|href=["']https?:/)
    }
    // data vẫn giữ trường nguon
    expect(tuoiData.quan_he_mui.nguon.link).toMatch(/^https:/)
  })
})
