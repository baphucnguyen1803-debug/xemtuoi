import type { KhoThiep, MauThiepId } from './types'
import type { RigId } from '../lib/rig'

const KEY = 'xemtuoi-thiep-draft'

export type ThiepDraft = {
  mau: MauThiepId
  kho: KhoThiep
  rigId: RigId
  gui: string
  tu: string
  loiChuc: string
  ve1?: string
  ve2?: string
}

export function saveThiepDraft(draft: ThiepDraft): void {
  sessionStorage.setItem(KEY, JSON.stringify(draft))
}

export function loadThiepDraft(): ThiepDraft | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    return JSON.parse(raw) as ThiepDraft
  } catch {
    return null
  }
}

export function clearThiepDraft(): void {
  sessionStorage.removeItem(KEY)
}

/** Chữ mẫu trên thiệp khi ô Gửi còn trống. */
export const GUI_MAU_XEM_TRUOC = 'Bố mẹ'

export function guiTrenThiep(gui: string): string {
  return gui.trim() || GUI_MAU_XEM_TRUOC
}
