/**
 * Tam Tai theo nhóm tam hợp (SPEC mục 12).
 * Hợi–Mão–Mùi: Tam Tai 2025–2027 (2027 là năm cuối).
 * Dần–Ngọ–Tuất: Tam Tai 2028–2030.
 */

import type { RigId } from './rig'
import { CON_GIAP_TEN } from './rig'

export type TamHopGroup = {
  id: string
  members: RigId[]
  tamTaiYears: [number, number, number]
}

export const TAM_HOP_GROUPS: TamHopGroup[] = [
  { id: 'than-ty-thin', members: ['than', 'tys', 'thin'], tamTaiYears: [2022, 2023, 2024] },
  { id: 'hoi-mao-mui', members: ['hoi', 'mao', 'mui'], tamTaiYears: [2025, 2026, 2027] },
  { id: 'dan-ngo-tuat', members: ['dan', 'ngo', 'tuat'], tamTaiYears: [2028, 2029, 2030] },
  { id: 'tyr-dau-suu', members: ['tyr', 'dau', 'suu'], tamTaiYears: [2031, 2032, 2033] },
]

export type TamTaiKetQua = {
  gapTamTai: boolean
  namTamTai: [number, number, number] | null
  nhan: 'Xấu' | 'Tốt'
  mucDo: 'xau' | 'tot'
  giaiThich: string
}

export function danhGiaTamTai(rigId: RigId, namXem: number = 2027): TamTaiKetQua {
  const group = TAM_HOP_GROUPS.find((g) => g.members.includes(rigId))
  if (!group) {
    return {
      gapTamTai: false,
      namTamTai: null,
      nhan: 'Tốt',
      mucDo: 'tot',
      giaiThich: `Không xác định được nhóm tam hợp cho ${CON_GIAP_TEN[rigId]}.`,
    }
  }

  const gapTamTai = group.tamTaiYears.includes(namXem)
  const ten = CON_GIAP_TEN[rigId]
  const [y1, , y3] = group.tamTaiYears

  if (gapTamTai) {
    return {
      gapTamTai: true,
      namTamTai: group.tamTaiYears,
      nhan: 'Xấu',
      mucDo: 'xau',
      giaiThich: `Tuổi ${ten} thuộc nhóm tam hợp đang trong chu kỳ Tam Tai ${y1}–${y3}. Năm ${namXem} nằm trong chu kỳ này.`,
    }
  }

  return {
    gapTamTai: false,
    namTamTai: group.tamTaiYears,
    nhan: 'Tốt',
    mucDo: 'tot',
    giaiThich: `Tuổi ${ten} thuộc nhóm có Tam Tai ${y1}–${y3}; năm ${namXem} không nằm trong chu kỳ đó.`,
  }
}
