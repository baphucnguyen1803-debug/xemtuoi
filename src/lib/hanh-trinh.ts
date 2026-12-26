/**
 * 6 mục của web, và chuyện khách đã thử mục nào.
 * Chỉ nhớ trên máy khách: tên các mục đã mở (localStorage) và con giáp đang xem (sessionStorage, đóng trang là quên).
 * Không có tên người, năm sinh hay giới tính.
 */
import { urlConGiapAnh, urlThiepMau } from './con-giap-anh'
import { urlVuiTet } from './dieu-huong'
import { isRigId, type RigId } from './rig'
import { urlSticker } from '../vui-tet/ve'

export type MucId = 'xem-tuoi' | 'lam-thiep' | 'sticker' | 'rut-loc' | 'xong-dat' | 'lich-tet'

export type Muc = {
  id: MucId
  ten: string
  /** Một dòng ngắn: mở ra thì được gì. */
  moTa: string
  anh: string
  den: (giap: RigId | null) => string
}

/** Thứ tự cũng là thứ tự gợi ý. */
export const CAC_MUC: Muc[] = [
  { id: 'xem-tuoi', ten: 'Xem tuổi 2027', moTa: 'Sao, hạn, màu', anh: urlConGiapAnh('thin', 'nhun_mung'), den: () => '/nam-sinh' },
  { id: 'lam-thiep', ten: 'Làm thiệp Tết', moTa: 'Tặng cả nhà', anh: urlThiepMau('bao-li-xi-dan.jpg'), den: () => '/lam-thiep' },
  { id: 'sticker', ten: 'Sticker Tết', moTa: 'Gửi Zalo cho vui', anh: urlSticker('mao', 'nhun_mung'), den: (g) => urlVuiTet('sticker', g) },
  { id: 'rut-loc', ten: 'Rút lộc Tết', moTa: 'Mỗi ngày một câu', anh: urlSticker('mui', 'li_xi'), den: () => '/rut-loc' },
  { id: 'xong-dat', ten: 'Tuổi xông đất', moTa: 'Mùng 1 mời ai?', anh: urlConGiapAnh('ngo', 'cui_chao'), den: (g) => urlVuiTet('xong-dat', g) },
  { id: 'lich-tet', ten: 'Lịch Tết', moTa: 'Ngày, giờ, hướng', anh: urlConGiapAnh('tuat', 'ngang_dau'), den: (g) => urlVuiTet('lich-tet', g) },
]

export const KEY_DA_THU = 'xemtuoi-da-thu'
export const KEY_GIAP = 'xemtuoi-giap'

/** Dự phòng khi trình duyệt chặn bộ nhớ: vẫn nhớ được trong lúc mở trang. */
let tam: MucId[] = []

export function mucDaThu(): MucId[] {
  let luu: unknown = null
  try {
    luu = JSON.parse(localStorage.getItem(KEY_DA_THU) ?? 'null')
  } catch {
    return tam
  }
  const ds = Array.isArray(luu) ? luu : []
  return CAC_MUC.map((m) => m.id).filter((id) => ds.includes(id))
}

/** Ghi thêm một mục đã thử, trả về danh sách mới. */
export function ghiDaThu(id: MucId): MucId[] {
  const cu = mucDaThu()
  const moi = CAC_MUC.map((m) => m.id).filter((x) => x === id || cu.includes(x))
  tam = moi
  try {
    if (moi.length !== cu.length) localStorage.setItem(KEY_DA_THU, JSON.stringify(moi))
  } catch {
    /* không lưu được thì dùng bản tạm */
  }
  return moi
}

/** Mục nên thử tiếp: mục đầu tiên chưa thử; đã thử hết thì null. */
export function mucTiepTheo(daThu: MucId[]): Muc | null {
  return CAC_MUC.find((m) => !daThu.includes(m.id)) ?? null
}

export function nhoGiap(id: RigId): void {
  try {
    sessionStorage.setItem(KEY_GIAP, id)
  } catch {
    /* bỏ qua */
  }
}

export function giapDangXem(): RigId | null {
  try {
    const v = sessionStorage.getItem(KEY_GIAP)
    return v && isRigId(v) ? v : null
  } catch {
    return null
  }
}
