import type { MauThiepId } from '../thiep/types'
import { assetUrl } from './duong-dan'
import type { RigId } from './rig'

export type ConGiapPose = 'cui_chao' | 'nhun_mung' | 'ngang_dau'

export function urlConGiapAnh(id: RigId, pose: ConGiapPose = 'nhun_mung'): string {
  return assetUrl(`con-giap/${id}_${pose}.webp`)
}

/** Mẫu thiết kế dùng pose nhún mừng cho cả 6 thiệp. */
export function poseThiep(_mau: MauThiepId): ConGiapPose {
  return 'nhun_mung'
}

export function urlNenThiep(mau: MauThiepId): string {
  return assetUrl(`nen-thiep/nen-${mau}.webp`)
}

/** Ảnh thiệp mẫu dựng sẵn lúc build. */
export function urlThiepMau(ten: string): string {
  return assetUrl(`thiep-mau/${ten}`)
}

export function urlThumbMau(mau: MauThiepId): string {
  return assetUrl(`thiep-mau/thumb-${mau}.webp`)
}
