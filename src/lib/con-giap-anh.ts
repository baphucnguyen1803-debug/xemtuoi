import type { MauThiepId } from '../thiep/types'
import { assetUrl } from './duong-dan'
import type { RigId } from './rig'

export type ConGiapPose = 'cui_chao' | 'nhun_mung' | 'ngang_dau'

export function urlConGiapAnh(id: RigId, pose: ConGiapPose = 'nhun_mung'): string {
  return assetUrl(`con-giap/${id}_${pose}.webp`)
}

/** Pose ảnh trên thiệp theo mẫu. */
export function poseThiep(mau: MauThiepId): ConGiapPose {
  if (mau === 'tem-thu') return 'cui_chao'
  if (mau === 'kinh-lup' || mau === 'giao-thua') return 'ngang_dau'
  return 'nhun_mung'
}

export function urlNenThiep(mau: MauThiepId): string {
  return assetUrl(`nen-thiep/nen-${mau}.webp`)
}
