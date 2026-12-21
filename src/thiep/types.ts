import type { RigId } from '../lib/rig'
import type { ConGiapPose } from '../lib/con-giap-anh'

export type MauThiepId =
  | 'troi-xanh-mai-vang'
  | 'cau-doi'
  | 'bao-li-xi'
  | 'kinh-lup'
  | 'giao-thua'
  | 'tem-thu'

export type KhoThiep = 'story' | 'feed'

export const KICH_THUOC: Record<KhoThiep, { w: number; h: number }> = {
  story: { w: 1080, h: 1920 },
  feed: { w: 1080, h: 1350 },
}

export const SAFE = 64
export const LOGO_W = 160

export type ThiepInput = {
  mau: MauThiepId
  kho: KhoThiep
  rigId: RigId
  gui: string
  tu: string
  loiChuc: string
  ve1?: string
  ve2?: string
  nenDem?: boolean
  /** Dáng con giáp; không có = theo mẫu (Bao lì xì: cầm lì xì, Giao thừa: nhảy cẫng, còn lại nhún mừng). */
  dang?: ConGiapPose
  /** Bảng màu nhấn (mã hex). Không có = màu gốc của mẫu. */
  mauNhan?: string[]
}

export const MAU_THIEP_V1: Array<{ id: MauThiepId; ten: string; sao: boolean }> = [
  { id: 'troi-xanh-mai-vang', ten: 'Trời xanh mai vàng', sao: true },
  { id: 'cau-doi', ten: 'Câu đối', sao: true },
  { id: 'bao-li-xi', ten: 'Bao lì xì', sao: true },
  { id: 'kinh-lup', ten: 'Kính lúp may mắn', sao: true },
  { id: 'giao-thua', ten: 'Giao thừa', sao: true },
  { id: 'tem-thu', ten: 'Tem thư', sao: true },
]
