import { lunarYearFromBirth } from './amlich'
import type { GioiTinh } from './sao-chieu-menh'

export type ThamSoKetQua = {
  /** Năm trên URL: năm sinh dương lịch, hoặc năm âm lịch khi amLich. */
  nam: number
  /** true = người dùng chọn chip năm âm lịch, không hỏi tháng. */
  amLich: boolean
  /** null = chưa chọn Nam | Nữ: trang hiện sao của cả hai. */
  gioi: GioiTinh | null
  /** Năm âm lịch đã tính (chọn thẳng năm âm, trước Tết, tháng 3 trở đi, "không nhớ"). */
  namAm: number
}

/**
 * Đọc tham số dùng chung của /ket-qua, /xem-them, /anh-tuoi: nam, gioi, truocTet, thang3, khongNho, amLich.
 * amLich=1: `nam` đã là năm âm lịch, dùng thẳng, không xét trước/sau Tết.
 * Trả về null khi năm thiếu hoặc sai (trang gọi LinkKetQuaSai). Thiếu gioi vẫn hợp lệ.
 */
export function docThamSoKetQua(params: URLSearchParams): ThamSoKetQua | null {
  const nam = Number(params.get('nam'))
  const g = params.get('gioi')
  const gioi: GioiTinh | null = g === 'nam' || g === 'nu' ? g : null
  if (!Number.isInteger(nam) || nam < 1930 || nam > 2026) return null
  const amLich = params.get('amLich') === '1'
  const thang3 = params.get('thang3') === '1'
  const khongNho = params.get('khongNho') === '1'
  const namAm = lunarYearFromBirth({
    solarYear: nam,
    beforeTet: amLich || thang3 || khongNho ? false : params.get('truocTet') === '1',
  })
  return { nam, amLich, gioi, namAm }
}
