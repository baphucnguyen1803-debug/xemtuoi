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
  lanVe: [] as Array<{ gui: string; tu: string; mauNhan?: string[]; dang?: string; rigId?: string; mau?: string }>,
}))

vi.mock('../src/thiep/veThiep', () => ({
  veThiep: async (
    _canvas: unknown,
    input: { gui: string; tu: string; mauNhan?: string[]; dang?: string; rigId?: string; mau?: string },
  ) => {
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
    expect(document.body.textContent).toContain('Miễn phí, không cần đăng ký, không lưu tên và năm sinh của bạn.')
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

async function moTab(ten: string) {
  const tab = [...document.querySelectorAll('[role="tab"]')].find((b) => b.textContent === ten) as
    | HTMLButtonElement
    | undefined
  expect(tab, ten).toBeTruthy()
  await act(async () => {
    tab!.click()
  })
}

function nut(ten: string): HTMLButtonElement | undefined {
  return [...document.querySelectorAll('button')].find((b) => b.textContent === ten) as
    | HTMLButtonElement
    | undefined
}

async function cho(ms: number) {
  await act(async () => {
    await new Promise((r) => setTimeout(r, ms))
  })
}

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

describe('bố cục làm thiệp', () => {
  it('4 tab (không còn tab Tên), chỉ 1 bảng mở một lúc', async () => {
    await ve('/lam-thiep')
    const tabs = [...document.querySelectorAll('[role="tablist"][aria-label="Các phần của thiệp"] [role="tab"]')]
    expect(tabs.map((t) => t.textContent)).toEqual(['Mẫu', 'Con giáp', 'Màu', 'Lời chúc'])
    for (const t of tabs) {
      await act(async () => {
        ;(t as HTMLButtonElement).click()
      })
      const mo = [...document.querySelectorAll('[role="tabpanel"][id^="bang-"]')].filter(
        (p) => !(p as HTMLElement).hidden && p.id !== 'bang-co-san' && p.id !== 'bang-tu-viet',
      )
      expect(mo.map((p) => p.id)).toEqual([t.getAttribute('aria-controls')])
      expect(t.getAttribute('aria-selected')).toBe('true')
    }
  })

  it('chỉ còn khổ dọc: không có nút Dọc/Vuông, xem trước tỉ lệ 1080/1920', async () => {
    await ve('/lam-thiep')
    await cho(300)
    expect(document.querySelector('[aria-label="Khổ ảnh"]')).toBeNull()
    const chu = [...document.querySelectorAll('button')].map((b) => b.textContent)
    expect(chu).not.toContain('Dọc')
    expect(chu).not.toContain('Vuông')
    const khung = document.querySelector<HTMLElement>('[data-vung="xem-truoc"] .nhu')
    expect(khung?.getAttribute('style')?.replace(/\s/g, '')).toContain('aspect-ratio:1080/1920')
  })

  it('đổi lựa chọn thì xem trước vẽ lại trong 150ms', async () => {
    await ve('/lam-thiep')
    await cho(200)
    const truoc = lanVe.length
    await moTab('Con giáp')
    await act(async () => {
      nut('Dần')!.click()
    })
    await cho(150)
    expect(lanVe.length).toBeGreaterThan(truoc)
  })
})

describe('bước lời chúc 2 cấp', () => {
  it('nhóm là 6 thẻ có icon; không còn cấp Cụ thể hơn', async () => {
    await ve('/lam-thiep')
    await moTab('Lời chúc')
    const the = [...document.querySelectorAll('button.lt-the')]
    expect(the.map((b) => b.textContent)).toEqual([
      'Ông bà, bố mẹ',
      'Vợ chồng, người yêu',
      'Anh chị em, bạn bè',
      'Sếp, đồng nghiệp',
      'Khách hàng, đối tác',
      'Con cháu',
    ])
    for (const b of the) expect(b.querySelector('svg'), b.textContent ?? '').toBeTruthy()
    expect(document.body.textContent).not.toContain('Cụ thể hơn')
    expect(document.querySelector('.lt-seg')).toBeNull()
  })

  it('câu có sẵn: 3 câu, câu theo tuổi đứng đầu có nhãn Hợp tuổi', async () => {
    await ve('/lam-thiep')
    await moTab('Lời chúc')
    const cau = [...document.querySelectorAll('#bang-co-san [role="radio"]')]
    expect(cau).toHaveLength(3)
    expect(cau[0].textContent).toContain('Hợp tuổi Mùi')
    expect(nut('Xem thêm câu')).toBeTruthy()
    await act(async () => {
      nut('Tự viết')!.click()
    })
    expect(document.querySelector('#tu-viet')).toBeTruthy()
    expect(document.body.textContent).toMatch(/\d+\/180/)
  })

  it('hàng Giọng văn: 3 chip một hàng, mặc định Ấm áp, đổi giọng thì danh sách đổi, câu theo tuổi vẫn đứng đầu', async () => {
    await ve('/lam-thiep')
    await moTab('Lời chúc')
    const nhom = document.querySelector('[role="group"][aria-label="Giọng văn"]')!
    const nutGiong = [...nhom.querySelectorAll('button')]
    expect(nutGiong.map((b) => b.textContent)).toEqual(['Ấm áp', 'Trang trọng', 'Vui vẻ'])
    expect(nhom.className).toContain('lt-loc')
    for (const b of nutGiong) expect(b.className).toContain('lt-loc-nut')
    expect(nutGiong.map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false'])
    // vị trí: sau lưới nhóm, trước tab Câu có sẵn
    const thuTu = [...document.querySelectorAll('h2, h3, .lt-tab-loi')].map((e) => e.textContent)
    expect(thuTu.indexOf('Giọng văn')).toBeGreaterThan(thuTu.indexOf('Gửi cho ai?'))
    expect(thuTu.indexOf('Giọng văn')).toBeLessThan(thuTu.findIndex((t) => t?.includes('Câu có sẵn')))

    const doc = () => [...document.querySelectorAll('#bang-co-san [role="radio"]')].map((b) => b.textContent ?? '')
    const amAp = doc()
    await act(async () => {
      nutGiong[1].click()
    })
    const trangTrong = doc()
    expect(nutGiong[1].getAttribute('aria-pressed')).toBe('true')
    expect(trangTrong[0]).toContain('Hợp tuổi Mùi')
    expect(trangTrong.slice(1)).not.toEqual(amAp.slice(1))
    await act(async () => {
      nutGiong[2].click()
    })
    const vuiVe = doc()
    expect(vuiVe[0]).toContain('Hợp tuổi Mùi')
    expect(vuiVe.slice(1)).not.toEqual(trangTrong.slice(1))
    expect(vuiVe.slice(1)).not.toEqual(amAp.slice(1))
    // câu mới dài 126–170 ký tự; câu cũ ngắn hơn
    expect(vuiVe[1].length).toBeGreaterThan(120)
  })

  it('web tự chọn nhóm theo tên thì hiện dòng Đã chọn theo tên · Đổi', async () => {
    await ve('/lam-thiep')
    const gui = document.querySelector('#gui') as HTMLInputElement
    await act(async () => {
      goTen(gui, 'Sếp Hùng')
    })
    await choNhom()
    await moTab('Lời chúc')
    expect(document.body.textContent).toContain('Đã chọn theo tên người nhận')
    expect(document.querySelectorAll('button.lt-the')).toHaveLength(1)
    await act(async () => {
      nut('Đổi')!.click()
    })
    expect(document.querySelectorAll('button.lt-the')).toHaveLength(6)
  })
})

describe('tab Màu', () => {
  it('mặc định Màu gốc; gợi ý 3 bảng theo hành của con giáp', async () => {
    await ve('/lam-thiep')
    await moTab('Màu')
    const chip = [...document.querySelectorAll('#bang-mau-nhan button.lt-chip')]
    expect(chip).toHaveLength(4)
    expect(chip[0].textContent).toBe('Màu gốc của mẫu')
    expect(chip[0].getAttribute('aria-pressed')).toBe('true')
    expect(chip.slice(1).map((c) => c.firstChild?.nextSibling?.firstChild?.textContent)).toEqual([
      'Bản mệnh',
      'Tương sinh',
      'Kết hợp',
    ])
    for (const c of chip.slice(1)) expect(c.querySelectorAll('.lt-cham span')).toHaveLength(3)
    expect(document.body.textContent).toContain('Theo tuổi Mùi · hành Thổ')
    expect(document.body.textContent).toContain('Theo quan niệm ngũ hành dân gian, chỉ để tham khảo.')
  })

  it('nhập năm sinh (ở tab Con giáp) thì tab Màu gợi ý theo mệnh nạp âm', async () => {
    await ve('/lam-thiep')
    await moTab('Con giáp')
    const o = document.querySelector('#nam-sinh-nhan') as HTMLInputElement
    await act(async () => {
      goTen(o, '1990')
    })
    await moTab('Màu')
    expect(document.body.textContent).toContain('Theo mệnh Lộ Bàng Thổ')
  })

  it('tab Màu không còn ô năm sinh', async () => {
    await ve('/lam-thiep')
    expect(document.querySelector('#bang-mau-nhan #nam-sinh-nhan')).toBeNull()
    expect(document.querySelector('#bang-giap #nam-sinh-nhan')).toBeTruthy()
  })

  it('chọn bảng màu thì thiệp vẽ với màu nhấn và draft giữ khi quay lại', async () => {
    await ve('/lam-thiep')
    await moTab('Màu')
    const banMenh = [...document.querySelectorAll('button.lt-chip')].find((c) =>
      c.textContent?.startsWith('Bản mệnh'),
    ) as HTMLButtonElement
    await act(async () => {
      banMenh.click()
    })
    await cho(200)
    expect(lanVe.at(-1)?.mauNhan).toHaveLength(3)
    await act(async () => {
      goTen(document.querySelector('#gui') as HTMLInputElement, 'Bố mẹ')
    })
    await act(async () => {
      nut('Xem thiệp')!.click()
    })
    const draft = JSON.parse(sessionStorage.getItem('xemtuoi-thiep-draft') ?? '{}')
    expect(draft.mau_nhan.loai).toBe('ban-menh')
    expect(draft.mau_nhan.mau).toHaveLength(3)

    act(() => root?.unmount())
    host?.remove()
    await ve('/lam-thiep')
    await moTab('Màu')
    const lai = [...document.querySelectorAll('button.lt-chip')].find((c) =>
      c.textContent?.startsWith('Bản mệnh'),
    )
    expect(lai?.getAttribute('aria-pressed')).toBe('true')
  })
})

describe('dáng con giáp', () => {
  const dangNut = () =>
    [...document.querySelectorAll('[role="group"][aria-label="Dáng con giáp"] button')] as HTMLButtonElement[]
  const dangDangChon = () => dangNut().filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent)
  const cho = async () => {
    for (let i = 0; i < 40; i++) {
      await act(async () => {
        await new Promise((r) => setTimeout(r, 20))
      })
    }
  }

  it('tab Con giáp có hàng Dáng: 5 ô ảnh thật của con giáp đang chọn, dáng chọn có tick', async () => {
    await ve('/lam-thiep')
    await moTab('Con giáp')
    const nut5 = dangNut()
    expect(nut5.map((b) => b.textContent)).toEqual(['Nhún mừng', 'Cúi chào', 'Nghiêng đầu', 'Cầm lì xì', 'Nhảy cẫng'])
    expect(nut5.map((b) => b.querySelector('img')?.getAttribute('src'))).toEqual([
      '/con-giap/mui_nhun_mung.webp',
      '/con-giap/mui_cui_chao.webp',
      '/con-giap/mui_ngang_dau.webp',
      '/con-giap/mui_li_xi.webp',
      '/con-giap/mui_nhay_cang.webp',
    ])
    expect(dangDangChon()).toEqual(['Nhún mừng'])
    expect(nut5[0].querySelector('.lt-dang-tick svg')).toBeTruthy()
    expect(nut5[1].querySelector('.lt-dang-tick')).toBeNull()
    // đổi con giáp → ảnh đổi theo
    const ngo = [...document.querySelectorAll('.lt-luoi-giap button')].find((b) => b.textContent === 'Ngọ') as HTMLButtonElement
    await act(async () => {
      ngo.click()
    })
    expect(dangNut().map((b) => b.querySelector('img')?.getAttribute('src'))[3]).toBe('/con-giap/ngo_li_xi.webp')
  })

  it('chưa chọn thì dáng theo mẫu: Bao lì xì → Cầm lì xì, Giao thừa → Nhảy cẫng, còn lại Nhún mừng', async () => {
    await ve('/lam-thiep')
    const chonMau = async (ten: string) => {
      await moTab('Mẫu')
      const b = [...document.querySelectorAll('.lt-luoi-mau button')].find((x) => x.textContent?.includes(ten)) as HTMLButtonElement
      await act(async () => {
        b.click()
      })
      await moTab('Con giáp')
    }
    await chonMau('Bao lì xì')
    expect(dangDangChon()).toEqual(['Cầm lì xì'])
    await chonMau('Giao thừa')
    expect(dangDangChon()).toEqual(['Nhảy cẫng'])
    await chonMau('Tem thư')
    expect(dangDangChon()).toEqual(['Nhún mừng'])
  })

  it('đã chọn dáng thì giữ khi đổi mẫu; veThiep nhận dang đã chọn; chưa chọn thì không gửi dang', async () => {
    await ve('/lam-thiep')
    await cho()
    expect(lanVe.at(-1)?.dang).toBeUndefined()
    await moTab('Con giáp')
    await act(async () => {
      dangNut()[1].click()
    })
    expect(dangDangChon()).toEqual(['Cúi chào'])
    await cho()
    expect(lanVe.at(-1)?.dang).toBe('cui_chao')
    await moTab('Mẫu')
    const b = [...document.querySelectorAll('.lt-luoi-mau button')].find((x) => x.textContent?.includes('Bao lì xì')) as HTMLButtonElement
    await act(async () => {
      b.click()
    })
    await moTab('Con giáp')
    expect(dangDangChon()).toEqual(['Cúi chào'])
    await cho()
    expect(lanVe.at(-1)?.dang).toBe('cui_chao')
    expect(lanVe.at(-1)?.mau).toBe('bao-li-xi')
  })

  it('xem thiệp lưu dáng vào draft, quay lại làm thiệp vẫn giữ dáng', async () => {
    await ve('/lam-thiep')
    await moTab('Con giáp')
    await act(async () => {
      dangNut()[4].click()
    })
    expect(dangDangChon()).toEqual(['Nhảy cẫng'])
    await act(async () => {
      goTen(document.querySelector('#gui') as HTMLInputElement, 'Bố mẹ')
    })
    // mô phỏng xemThiep(): lưu draft qua nút Xem thiệp
    const xem = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Xem thiệp') as HTMLButtonElement
    await act(async () => {
      xem.click()
    })
    expect(JSON.parse(sessionStorage.getItem('xemtuoi-thiep-draft')!).dang).toBe('nhay_cang')
    act(() => root?.unmount())
    host?.remove()
    await ve('/lam-thiep')
    await moTab('Con giáp')
    expect(dangDangChon()).toEqual(['Nhảy cẫng'])
  })

  it('draft cũ không có dang hoặc dang lạ thì vẽ theo mẫu', async () => {
    saveThiepDraft({ mau: 'giao-thua', rigId: 'mui', gui: '', tu: '', loiChuc: '' })
    await ve('/lam-thiep')
    await moTab('Con giáp')
    expect(dangDangChon()).toEqual(['Nhảy cẫng'])
    act(() => root?.unmount())
    host?.remove()
    sessionStorage.setItem(
      'xemtuoi-thiep-draft',
      JSON.stringify({ mau: 'giao-thua', rigId: 'mui', gui: '', tu: '', loiChuc: '', dang: 'bay_luon' }),
    )
    await ve('/lam-thiep')
    await moTab('Con giáp')
    expect(dangDangChon()).toEqual(['Nhảy cẫng'])
  })
})

describe('Gửi / Từ ngay dưới ảnh xem trước', () => {
  it('hai ô nằm sau ảnh xem trước và trước hàng tab; nhãn nhìn thấy được', async () => {
    await ve('/lam-thiep')
    const xemTruoc = document.querySelector('[data-vung="xem-truoc"]')!
    const hang = document.querySelector('[data-vung="ten-nguoi"]')!
    const tabs = document.querySelector('.lt-tabs')!
    expect(xemTruoc.nextElementSibling).toBe(hang)
    expect(hang.compareDocumentPosition(tabs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(document.querySelector('label[for="gui"]')?.textContent).toBe('Gửi')
    expect(document.querySelector('label[for="tu"]')?.textContent).toBe('Từ')
    // cùng nằm trong vùng dính trên cùng
    expect(hang.closest('[data-vung="dinh"]')).toBeTruthy()
  })

  it('bấm Xem thiệp khi Gửi trống: không chuyển trang, focus ô Gửi, hiện nhắc và nút Vẫn xem thiệp', async () => {
    await ve('/lam-thiep')
    expect(document.querySelector('.lt-nhac')).toBeNull()
    await act(async () => {
      nut('Xem thiệp')!.click()
    })
    expect(document.querySelector('.lt-nhac')?.textContent).toContain('chưa điền ô “Gửi”')
    expect(document.activeElement).toBe(document.querySelector('#gui'))
    expect(document.querySelector('#gui')?.getAttribute('aria-invalid')).toBe('true')
    expect(sessionStorage.getItem('xemtuoi-thiep-draft')).toBeNull()
    expect(nut('Vẫn xem thiệp')?.className).toContain('btn-secondary')
    // điền tên thì lời nhắc biến mất
    await act(async () => {
      goTen(document.querySelector('#gui') as HTMLInputElement, 'Bà')
    })
    expect(document.querySelector('.lt-nhac')).toBeNull()
  })

  it('Vẫn xem thiệp: lưu bản nháp với Gửi trống và sang trang gửi', async () => {
    await ve('/lam-thiep')
    await act(async () => {
      nut('Xem thiệp')!.click()
    })
    await act(async () => {
      nut('Vẫn xem thiệp')!.click()
    })
    const draft = JSON.parse(sessionStorage.getItem('xemtuoi-thiep-draft') ?? 'null')
    expect(draft?.gui).toBe('')
  })

  it('đã điền Gửi thì Xem thiệp lưu bản nháp ngay, không nhắc', async () => {
    await ve('/lam-thiep')
    await act(async () => {
      goTen(document.querySelector('#gui') as HTMLInputElement, 'Ông bà')
    })
    await act(async () => {
      nut('Xem thiệp')!.click()
    })
    expect(document.querySelector('.lt-nhac')).toBeNull()
    expect(JSON.parse(sessionStorage.getItem('xemtuoi-thiep-draft')!).gui).toBe('Ông bà')
  })
})

describe('năm sinh người nhận ở tab Con giáp', () => {
  const giapDangChon = () =>
    [...document.querySelectorAll('#bang-giap .lt-luoi-giap button[aria-pressed="true"]')].map((b) => b.textContent)

  it('ô năm sinh nằm đầu tab Con giáp, trước lưới 12 con giáp', async () => {
    await ve('/lam-thiep')
    const o = document.querySelector('#bang-giap #nam-sinh-nhan')!
    const luoi = document.querySelector('#bang-giap .lt-luoi-giap')!
    expect(o.compareDocumentPosition(luoi) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('nhập năm sinh thì tự chọn con giáp theo Tết âm lịch, kèm câu nhắc Tết', async () => {
    await ve('/lam-thiep')
    await moTab('Con giáp')
    expect(giapDangChon()).toEqual(['Mùi'])
    const o = document.querySelector('#nam-sinh-nhan') as HTMLInputElement
    // 1990 Canh Ngọ, 1995 Ất Hợi, 2000 Canh Thìn
    for (const [nam, con] of [
      ['1990', 'Ngọ'],
      ['1995', 'Hợi'],
      ['2000', 'Thìn'],
    ] as const) {
      await act(async () => {
        goTen(o, nam)
      })
      expect(giapDangChon(), nam).toEqual([con])
    }
    const ghi = document.querySelector('#nam-sinh-nhan-ghi-chu')!.textContent!
    expect(ghi).toContain('Đã chọn tuổi Thìn')
    expect(ghi).toMatch(/Mùng 1 Tết năm 2000 là \d+\/\d+/)
    expect(ghi).toContain('Gợi ý màu theo mệnh')
    await cho(200)
    expect(lanVe.at(-1)?.rigId).toBe('thin')
  })

  it('chọn lại con giáp bằng tay thì giữ lựa chọn; nhập dở (3 chữ số) chưa đổi', async () => {
    await ve('/lam-thiep')
    await moTab('Con giáp')
    const o = document.querySelector('#nam-sinh-nhan') as HTMLInputElement
    await act(async () => {
      goTen(o, '199')
    })
    expect(giapDangChon()).toEqual(['Mùi'])
    await act(async () => {
      goTen(o, '1996')
    })
    expect(giapDangChon()).toEqual(['Tý'])
    await act(async () => {
      nut('Dần')!.click()
    })
    expect(giapDangChon()).toEqual(['Dần'])
  })

  it('mở lại từ bản nháp có năm sinh: không ghi đè con giáp đã chọn', async () => {
    saveThiepDraft({
      mau: 'troi-xanh-mai-vang',
      rigId: 'dan',
      gui: 'Bà',
      tu: '',
      loiChuc: '',
      mau_nhan: { loai: 'ban-menh', namSinh: 1990, mau: ['#1f3a68', '#2ec4b6', '#f5a332'] },
    })
    await ve('/lam-thiep')
    await moTab('Con giáp')
    expect(giapDangChon()).toEqual(['Dần'])
    expect((document.querySelector('#nam-sinh-nhan') as HTMLInputElement).value).toBe('1990')
  })
})
