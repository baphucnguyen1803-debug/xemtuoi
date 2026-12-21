import type { MauThiepId } from '../thiep/types'
import { assetUrl } from './duong-dan'
import type { RigId } from './rig'
import { laNenMoi } from '../thiep/mau-nen-moi'

export type ConGiapPose = 'cui_chao' | 'nhun_mung' | 'ngang_dau' | 'li_xi' | 'nhay_cang'

/** 5 dáng con giáp để chọn trên thiệp (ảnh public/con-giap/<id>_<dáng>.webp). */
export const DANG_THIEP: Array<{ id: ConGiapPose; ten: string }> = [
  { id: 'nhun_mung', ten: 'Nhún mừng' },
  { id: 'cui_chao', ten: 'Cúi chào' },
  { id: 'ngang_dau', ten: 'Nghiêng đầu' },
  { id: 'li_xi', ten: 'Cầm lì xì' },
  { id: 'nhay_cang', ten: 'Nhảy cẫng' },
]

export const DANG_MAC_DINH: ConGiapPose = 'nhun_mung'

export function laDangHopLe(v: unknown): v is ConGiapPose {
  return DANG_THIEP.some((d) => d.id === v)
}

export function urlConGiapAnh(id: RigId, pose: ConGiapPose = 'nhun_mung'): string {
  return assetUrl(`con-giap/${id}_${pose}.webp`)
}

/** Dáng mặc định theo mẫu khi người dùng chưa tự chọn: Bao lì xì cầm lì xì, Giao thừa nhảy cẫng. */
export function dangMacDinhTheoMau(mau: MauThiepId): ConGiapPose {
  if (mau === 'bao-li-xi') return 'li_xi'
  if (mau === 'giao-thua') return 'nhay_cang'
  return DANG_MAC_DINH
}

/** Dáng vẽ trên thiệp: người dùng đã chọn thì theo lựa chọn, chưa thì theo mẫu. */
export function poseThiep(mau: MauThiepId, dang?: ConGiapPose | null): ConGiapPose {
  return dang && laDangHopLe(dang) ? dang : dangMacDinhTheoMau(mau)
}

/** Mẫu nền mới có 2 ảnh nền riêng cho khổ Dọc (1080×1920) và khổ Vuông (1080×1350). */
export function urlNenThiep(mau: MauThiepId, kho: 'story' | 'feed' = 'story'): string {
  const hauTo = kho === 'feed' && laNenMoi(mau) ? '-feed' : ''
  return assetUrl(`nen-thiep/nen-${mau}${hauTo}.webp`)
}

/** Ảnh thiệp mẫu dựng sẵn lúc build. */
export function urlThiepMau(ten: string): string {
  return assetUrl(`thiep-mau/${ten}`)
}

export function urlThumbMau(mau: MauThiepId): string {
  return assetUrl(`thiep-mau/thumb-${mau}.webp`)
}
