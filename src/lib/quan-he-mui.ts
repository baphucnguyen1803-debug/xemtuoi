/**
 * Quan hệ địa chi với năm Mùi 2027 (SPEC mục 4–5).
 * Nguồn đầy đủ trong data/tuoi-2027.json (hiện MẪU).
 */

import type { RigId } from './rig'
import { CON_GIAP_TEN, DIA_CHI_INDEX, RIG_IDS } from './rig'

/** Nhị hợp của Mùi = Ngọ */
export const NHI_HOP_MUI: RigId[] = ['ngo']
/** Tam hợp Mùi = Mão + Hợi (+ Mùi) */
export const TAM_HOP_MUI: RigId[] = ['mao', 'hoi', 'mui']
/** Xung Mùi = Sửu */
export const XUNG_MUI: RigId[] = ['suu']

export type LoaiQuanHe = 'ban_than' | 'nhi_hop' | 'tam_hop' | 'xung' | 'khac'

export const NHAN_QUAN_HE: Record<LoaiQuanHe, string> = {
  ban_than: 'Tuổi của năm',
  nhi_hop: 'Nhị hợp',
  tam_hop: 'Tam hợp',
  xung: 'Xung',
  khac: 'Không xung hợp trực tiếp',
}

export function quanHeVoiMui(rigId: RigId): LoaiQuanHe {
  if (rigId === 'mui') return 'ban_than'
  if (NHI_HOP_MUI.includes(rigId)) return 'nhi_hop'
  if (TAM_HOP_MUI.includes(rigId)) return 'tam_hop'
  if (XUNG_MUI.includes(rigId)) return 'xung'
  return 'khac'
}

export function nhanQuanHe(rigId: RigId): string {
  return NHAN_QUAN_HE[quanHeVoiMui(rigId)]
}

export function giaiThichQuanHe(rigId: RigId): string {
  const ten = CON_GIAP_TEN[rigId]
  switch (quanHeVoiMui(rigId)) {
    case 'ban_than':
      return `Năm 2027 là năm tuổi ${ten} (Đinh Mùi).`
    case 'nhi_hop':
      return `Tuổi ${ten} nhị hợp với Mùi — theo dân gian là cặp hợp năm nay.`
    case 'tam_hop':
      return `Tuổi ${ten} thuộc tam hợp với Mùi (Mão–Mùi–Hợi).`
    case 'xung':
      return `Tuổi ${ten} xung với Mùi (Sửu–Mùi).`
    default:
      return `Tuổi ${ten} không nằm trong nhị hợp, tam hợp hay xung trực tiếp với Mùi.`
  }
}

/** Vị trí trên vòng 12: Mùi ở đỉnh (góc -90° / 12 giờ). */
export function gocTrenVong(rigId: RigId): number {
  const muiIdx = DIA_CHI_INDEX.mui
  const idx = DIA_CHI_INDEX[rigId]
  const offset = (idx - muiIdx + 12) % 12
  // 0 ở đỉnh, tăng theo chiều kim đồng hồ
  return -Math.PI / 2 + (offset * 2 * Math.PI) / 12
}

export function tatCaTrenVong(): Array<{ id: RigId; goc: number; ten: string }> {
  return RIG_IDS.map((id) => ({
    id,
    goc: gocTrenVong(id),
    ten: CON_GIAP_TEN[id],
  }))
}
