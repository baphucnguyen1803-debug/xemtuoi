/**
 * Tam Tai theo nhóm tam hợp (SPEC mục 12).
 * Chu kỳ lặp mỗi 12 năm — không cố định một bộ năm.
 * Epoch (năm đầu chu kỳ đã biết):
 *   Thân–Tý–Thìn: 2022 → tiếp theo 2034–2036
 *   Hợi–Mão–Mùi: 2025–2027
 *   Dần–Ngọ–Tuất: 2028–2030
 *   Tỵ–Dậu–Sửu: 2031–2033
 */

import type { RigId } from './rig'
import { CON_GIAP_TEN } from './rig'

export type TamHopGroup = {
  id: string
  members: RigId[]
  /** Năm bắt đầu một chu kỳ đã đối chiếu (epoch) */
  epochStart: number
}

export const TAM_HOP_GROUPS: TamHopGroup[] = [
  { id: 'than-ty-thin', members: ['than', 'tys', 'thin'], epochStart: 2022 },
  { id: 'hoi-mao-mui', members: ['hoi', 'mao', 'mui'], epochStart: 2025 },
  { id: 'dan-ngo-tuat', members: ['dan', 'ngo', 'tuat'], epochStart: 2028 },
  { id: 'tyr-dau-suu', members: ['tyr', 'dau', 'suu'], epochStart: 2031 },
]

/** Chu kỳ 3 năm chứa hoặc sắp tới so với namXem (lặp 12 năm). */
export function chuKyTamTai(
  epochStart: number,
  namXem: number,
): [number, number, number] {
  const offset = Math.floor((namXem - epochStart) / 12)
  let start = epochStart + offset * 12
  if (namXem > start + 2) {
    start += 12
  }
  return [start, start + 1, start + 2]
}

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

  const namTamTai = chuKyTamTai(group.epochStart, namXem)
  const gapTamTai = namXem >= namTamTai[0] && namXem <= namTamTai[2]
  const ten = CON_GIAP_TEN[rigId]
  const [y1, , y3] = namTamTai

  if (gapTamTai) {
    return {
      gapTamTai: true,
      namTamTai,
      nhan: 'Xấu',
      mucDo: 'xau',
      giaiThich: `Tuổi ${ten} thuộc nhóm tam hợp đang trong chu kỳ Tam Tai ${y1}–${y3}. Năm ${namXem} nằm trong chu kỳ này.`,
    }
  }

  return {
    gapTamTai: false,
    namTamTai,
    nhan: 'Tốt',
    mucDo: 'tot',
    giaiThich: `Tuổi ${ten} thuộc nhóm có Tam Tai ${y1}–${y3}; năm ${namXem} không nằm trong chu kỳ đó.`,
  }
}
