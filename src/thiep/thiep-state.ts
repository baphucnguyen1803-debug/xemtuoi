import type { MauThiepId } from './types'
import type { RigId } from '../lib/rig'
import type { LoaiBangMau } from '../lib/bang-mau-thiep'
import { khoPhien } from '../lib/kho-phien'
import { laDangHopLe, type ConGiapPose } from '../lib/con-giap-anh'

const KEY = 'xemtuoi-thiep-draft'

export type ThiepDraft = {
  mau: MauThiepId
  rigId: RigId
  gui: string
  tu: string
  loiChuc: string
  ve1?: string
  ve2?: string
  /** Bảng màu nhấn; không có hoặc loai 'goc' = màu gốc của mẫu. */
  mau_nhan?: MauNhanDraft
  /** Dáng con giáp người dùng đã chọn; chưa chọn thì không có (vẽ theo mẫu). */
  dang?: ConGiapPose
}

export type MauNhanDraft = {
  loai: LoaiBangMau
  namSinh?: number
  /** Mã màu đã tính lúc lưu — trang gửi vẽ thẳng, không tính lại. */
  mau?: string[]
}

export function saveThiepDraft(draft: ThiepDraft): void {
  khoPhien.setItem(KEY, JSON.stringify(draft))
}

export function loadThiepDraft(): ThiepDraft | null {
  try {
    const raw = khoPhien.getItem(KEY)
    if (!raw) return null
    const d = JSON.parse(raw) as ThiepDraft & { kho?: unknown }
    // Bản nháp cũ có khổ Vuông (feed): bỏ qua trường này, thiệp chỉ còn khổ dọc.
    delete d.kho
    if (d.dang !== undefined && !laDangHopLe(d.dang)) delete d.dang
    return d
  } catch {
    return null
  }
}

export function clearThiepDraft(): void {
  khoPhien.removeItem(KEY)
}

/** Chữ mẫu trên thiệp khi ô Gửi còn trống. */
export const GUI_MAU_XEM_TRUOC = 'Bố mẹ'

export function guiTrenThiep(gui: string): string {
  return gui.trim() || GUI_MAU_XEM_TRUOC
}
