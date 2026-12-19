/**
 * Quan hệ địa chi với năm Mùi 2027 — đọc quan_he_mui + thai_tue_2027.quan_he.
 */

import type { RigId } from './rig'
import { CON_GIAP_TEN, DIA_CHI_INDEX, RIG_IDS } from './rig'
import { tuoiData } from './tuoi-data'

export const NHI_HOP_MUI: RigId[] = tuoiData.quan_he_mui.nhi_hop
export const TAM_HOP_MUI: RigId[] = [
  ...tuoiData.quan_he_mui.tam_hop,
  'mui',
]
export const XUNG_MUI: RigId[] = tuoiData.quan_he_mui.xung
export const HAI_MUI: RigId[] = tuoiData.quan_he_mui.hai ?? []

export type LoaiQuanHe = 'ban_than' | 'nhi_hop' | 'tam_hop' | 'xung' | 'hai' | 'khac'

export const NHAN_QUAN_HE: Record<LoaiQuanHe, string> = {
  ban_than: 'Tuổi của năm',
  nhi_hop: 'Nhị hợp',
  tam_hop: 'Tam hợp',
  xung: 'Xung',
  hai: 'Hại',
  khac: 'Không xung hợp trực tiếp',
}

export function quanHeVoiMui(rigId: RigId): LoaiQuanHe {
  if (rigId === 'mui') return 'ban_than'
  if (NHI_HOP_MUI.includes(rigId)) return 'nhi_hop'
  if ((tuoiData.quan_he_mui.tam_hop as RigId[]).includes(rigId)) return 'tam_hop'
  if (XUNG_MUI.includes(rigId)) return 'xung'
  if (HAI_MUI.includes(rigId)) return 'hai'
  return 'khac'
}

/**
 * Nhãn "Quan hệ của bạn" trên Xem thêm.
 * Ưu tiên nhãn ngắn theo review: Tý → Hại; Tuất / Thìn theo Thái Tuế.
 */
export function nhanQuanHe(rigId: RigId): string {
  if (rigId === 'tys') return 'Hại'
  if (rigId === 'tuat') return 'Hình, Phá (theo phần lớn nguồn)'
  if (rigId === 'thin') return 'Hình (chỉ VTC News ghi)'
  const thai = tuoiData.thai_tue_2027.quan_he[rigId]
  if (thai && (rigId === 'mui' || rigId === 'suu')) return thai
  return NHAN_QUAN_HE[quanHeVoiMui(rigId)]
}

export function giaiThichQuanHe(rigId: RigId): string {
  const ten = CON_GIAP_TEN[rigId]
  const thai = tuoiData.thai_tue_2027.quan_he[rigId]
  if (rigId === 'tys') {
    return `Tuổi ${ten} hại với Mùi — theo dân gian là cặp Hại Thái Tuế năm nay.`
  }
  if (rigId === 'tuat') {
    return `Tuổi ${ten}: Hình và Phá Thái Tuế theo phần lớn nguồn.`
  }
  if (rigId === 'thin') {
    return `Tuổi ${ten}: Hình Thái Tuế — chỉ VTC News ghi; nguồn khác không xếp Thìn phạm Thái Tuế.`
  }
  switch (quanHeVoiMui(rigId)) {
    case 'ban_than':
      return `Năm 2027 là năm tuổi ${ten} (Đinh Mùi).`
    case 'nhi_hop':
      return `Tuổi ${ten} nhị hợp với Mùi — theo dân gian là cặp hợp năm nay.`
    case 'tam_hop':
      return `Tuổi ${ten} thuộc tam hợp với Mùi (Mão–Mùi–Hợi).`
    case 'xung':
      return `Tuổi ${ten} xung với Mùi (Sửu–Mùi).${thai ? ` ${thai}.` : ''}`
    case 'hai':
      return `Tuổi ${ten} hại với Mùi.`
    default:
      return `Tuổi ${ten} không nằm trong nhị hợp, tam hợp, xung hay hại trực tiếp với Mùi.`
  }
}

/** Vị trí trên vòng 12: Mùi ở đỉnh (góc -90° / 12 giờ). */
export function gocTrenVong(rigId: RigId): number {
  const muiIdx = DIA_CHI_INDEX.mui
  const idx = DIA_CHI_INDEX[rigId]
  const offset = (idx - muiIdx + 12) % 12
  return -Math.PI / 2 + (offset * 2 * Math.PI) / 12
}

export function tatCaTrenVong(): Array<{ id: RigId; goc: number; ten: string }> {
  return RIG_IDS.map((id) => ({
    id,
    goc: gocTrenVong(id),
    ten: CON_GIAP_TEN[id],
  }))
}
