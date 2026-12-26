/** @vitest-environment jsdom */
import { readFileSync } from 'node:fs'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from '../src/App'
import { TIEU_DE, TIEU_DE_KHONG_THAY, tieuDeTrang } from '../src/lib/tieu-de'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const MONG_DOI: Array<[string, string]> = [
  ['/', 'Xem tuổi 2027 · Làm thiệp Tết · Lều báo Happy'],
  ['/nam-sinh?giap=mao', 'Nhập năm sinh · Lều báo Happy'],
  ['/nam-sinh/thang?nam=1987&gioi=nu', 'Nhập năm sinh · Lều báo Happy'],
  ['/ket-qua?nam=1987&gioi=nu&truocTet=0&amLich=1', 'Kết quả xem tuổi 2027 · Lều báo Happy'],
  ['/anh-tuoi?nam=1987&gioi=nu&truocTet=0&amLich=1', 'Ảnh hồ sơ tuổi · Lều báo Happy'],
  ['/xem-them?nam=1987&gioi=nu&truocTet=0&amLich=1', 'Xem thêm về tuổi · Lều báo Happy'],
  ['/cach-tinh?nam=1987&gioi=nu', 'Cách tính · Lều báo Happy'],
  ['/lam-thiep?giap=mao', 'Làm thiệp Tết · Lều báo Happy'],
  ['/gui-thiep', 'Gửi thiệp · Lều báo Happy'],
  ['/sticker?giap=mao', 'Sticker con giáp · Lều báo Happy'],
  ['/xong-dat?giap=mao', 'Tuổi xông đất 2027 · Lều báo Happy'],
  ['/lich-tet?giap=mao', 'Lịch Tết theo tuổi · Lều báo Happy'],
  ['/rut-loc', 'Rút lộc Tết · Lều báo Happy'],
  ['/khong-co-trang-nay', 'Không tìm thấy trang · Lều báo Happy'],
]

let root: Root | null = null
beforeEach(() => {
  window.scrollTo = () => {}
  document.title = 'chưa đặt'
})
afterEach(() => {
  act(() => root?.unmount())
  root = null
  document.body.innerHTML = ''
})

async function ve(duong: string) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => {
    root!.render(
      <MemoryRouter initialEntries={[duong]}>
        <App />
      </MemoryRouter>,
    )
  })
}

describe('tiêu đề từng trang', () => {
  it.each(MONG_DOI)('%s', async (duong, tieuDe) => {
    await ve(duong)
    expect(document.title).toBe(tieuDe)
  })

  it('đổi trang trong web thì đổi tiêu đề', async () => {
    await ve('/')
    await act(async () => {
      document.querySelector<HTMLElement>('a[href="/nam-sinh"]')!.click()
    })
    expect(document.title).toBe('Nhập năm sinh · Lều báo Happy')
  })

  it('mọi đường dẫn trong App đều có tiêu đề riêng, dấu / ở cuối vẫn nhận', () => {
    const duong = [...readFileSync('src/App.tsx', 'utf8').matchAll(/<Route path="([^"*]+)"/g)].map((m) => m[1])
    expect(duong.sort()).toEqual(Object.keys(TIEU_DE).sort())
    for (const d of duong) expect(tieuDeTrang(d)).toBe(TIEU_DE[d])
    expect(tieuDeTrang('/ket-qua/')).toBe(TIEU_DE['/ket-qua'])
    expect(tieuDeTrang('/ket-qua/la')).toBe(TIEU_DE_KHONG_THAY)
  })

  it('tiêu đề trang đầu khớp index.html', () => {
    expect(readFileSync('index.html', 'utf8')).toContain(`<title>${TIEU_DE['/']}</title>`)
  })
})
