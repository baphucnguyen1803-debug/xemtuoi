import { lunarYearFromBirth } from './amlich'
import type { GioiTinh } from './sao-chieu-menh'

export type ThamSoKetQua = {
  /** Năm sinh dương lịch. */
  nam: number
  gioi: GioiTinh
  /** Năm âm lịch đã tính (trước Tết, tháng 3 trở đi, "không nhớ"). */
  namAm: number
}

/**
 * Đọc tham số dùng chung của /ket-qua, /xem-them, /anh-tuoi: nam, gioi, truocTet, thang3, khongNho.
 * Trả về null khi thiếu hoặc sai (trang gọi LinkKetQuaSai).
 */
export function docThamSoKetQua(params: URLSearchParams): ThamSoKetQua | null {
  const nam = Number(params.get('nam'))
  const g = params.get('gioi')
  const gioi: GioiTinh | null = g === 'nam' || g === 'nu' ? g : null
  if (!gioi || !Number.isInteger(nam) || nam < 1930 || nam > 2026) return null
  const thang3 = params.get('thang3') === '1'
  const khongNho = params.get('khongNho') === '1'
  const namAm = lunarYearFromBirth({
    solarYear: nam,
    beforeTet: thang3 || khongNho ? false : params.get('truocTet') === '1',
  })
  return { nam, gioi, namAm }
}
