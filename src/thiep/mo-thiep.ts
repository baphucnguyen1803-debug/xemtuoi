import { khoPhien, type KhoNho } from '../lib/kho-phien'
import type { ThiepDraft } from './thiep-state'

/** Cờ do trang làm thiệp bật khi bấm "Xem thiệp"; trang gửi đọc rồi xoá. */
export const KEY_MO_THIEP = 'xemtuoi-mo-thiep'
/** Dấu vân của thiệp đã chạy hiệu ứng mở trong phiên này. */
export const KEY_DA_MO_THIEP = 'xemtuoi-da-mo-thiep'

/** Nhận diện "một thiệp": mẫu, con giáp, người nhận, người gửi, lời chúc. Đổi khổ/màu nhấn không tính. */
export function danhTinhThiep(d: ThiepDraft): string {
  return JSON.stringify([d.mau, d.rigId, d.gui, d.tu, d.loiChuc, d.ve1 ?? '', d.ve2 ?? ''])
}

export function giamChuyenDong(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/** Chỉ đọc, không đổi gì: có nên chạy hiệu ứng mở thiệp lúc vào trang gửi không. */
export function nenMoThiep(draft: ThiepDraft | null, storage: KhoNho = khoPhien): boolean {
  if (!draft) return false
  if (giamChuyenDong()) return false
  if (storage.getItem(KEY_MO_THIEP) !== '1') return false
  return storage.getItem(KEY_DA_MO_THIEP) !== danhTinhThiep(draft)
}

/** Gọi trong effect lúc vào trang: xoá cờ, ghi nhớ thiệp đã mở. */
export function ghiNhoDaMo(draft: ThiepDraft | null, daChay: boolean, storage: KhoNho = khoPhien): void {
  storage.removeItem(KEY_MO_THIEP)
  if (draft && daChay) storage.setItem(KEY_DA_MO_THIEP, danhTinhThiep(draft))
}
