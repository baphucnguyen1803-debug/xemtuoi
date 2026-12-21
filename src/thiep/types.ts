import type { RigId } from '../lib/rig'
import type { ConGiapPose } from '../lib/con-giap-anh'

export type MauThiepId =
  | 'troi-xanh-mai-vang'
  | 'cau-doi'
  | 'bao-li-xi'
  | 'kinh-lup'
  | 'giao-thua'
  | 'tem-thu'
  | 'son-mai'
  | 'dong-ho'
  | 'hoi-an'
  | 'gom-lam'
  | 'lua-theu'
  | 'mai-nam-bo'

/** Thiệp chỉ có một khổ dọc 1080×1920 (Story). */
export const THIEP_W = 1080
export const THIEP_H = 1920

export const SAFE = 64
export const LOGO_W = 160

export type ThiepInput = {
  mau: MauThiepId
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

export type PhongCach = 'truyen-thong' | 'hien-dai' | 'sang-trong'

export const PHONG_CACH: Array<{ id: PhongCach; ten: string }> = [
  { id: 'truyen-thong', ten: 'Truyền thống' },
  { id: 'hien-dai', ten: 'Hiện đại' },
  { id: 'sang-trong', ten: 'Sang trọng' },
]

export const MAU_THIEP_V1: Array<{
  id: MauThiepId
  ten: string
  sao: boolean
  phong_cach: PhongCach
  /** Mẫu mới thêm: hiện nhãn "Mới" trên ô chọn. */
  moi: boolean
}> = [
  { id: 'troi-xanh-mai-vang', ten: 'Trời xanh mai vàng', sao: true, phong_cach: 'hien-dai', moi: false },
  { id: 'cau-doi', ten: 'Câu đối', sao: true, phong_cach: 'truyen-thong', moi: false },
  { id: 'bao-li-xi', ten: 'Bao lì xì', sao: true, phong_cach: 'truyen-thong', moi: false },
  { id: 'kinh-lup', ten: 'Kính lúp may mắn', sao: true, phong_cach: 'hien-dai', moi: false },
  { id: 'giao-thua', ten: 'Giao thừa', sao: true, phong_cach: 'sang-trong', moi: false },
  { id: 'tem-thu', ten: 'Tem thư', sao: true, phong_cach: 'hien-dai', moi: false },
  { id: 'son-mai', ten: 'Mai đào ngày Tết', sao: false, phong_cach: 'truyen-thong', moi: true },
  { id: 'dong-ho', ten: 'Tranh Đông Hồ', sao: false, phong_cach: 'truyen-thong', moi: true },
  { id: 'hoi-an', ten: 'Đèn lồng Hội An', sao: false, phong_cach: 'sang-trong', moi: true },
  { id: 'gom-lam', ten: 'Gốm lam', sao: false, phong_cach: 'hien-dai', moi: true },
  { id: 'lua-theu', ten: 'Lụa thêu', sao: false, phong_cach: 'sang-trong', moi: true },
  { id: 'mai-nam-bo', ten: 'Mai vàng Nam Bộ', sao: false, phong_cach: 'hien-dai', moi: true },
]
