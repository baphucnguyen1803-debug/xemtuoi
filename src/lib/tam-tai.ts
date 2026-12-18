/**
 * Tam Tai theo nhóm trong data/tuoi-2027.json (tam_tai.nhom).
 */

import type { RigId } from './rig'
import { CON_GIAP_TEN } from './rig'
import { tuoiData } from './tuoi-data'

/** Chu kỳ 3 năm hiện hoặc sắp tới so với namXem (lặp 12 năm từ epoch). */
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

function epochTuNhom(nam: number[]): number {
  // Năm đầu trong mảng data là epoch của chu kỳ đã ghi
  return nam[0]
}

export function danhGiaTamTai(rigId: RigId, namXem: number = 2027): TamTaiKetQua {
  const group = tuoiData.tam_tai.nhom.find((g) =>
    (g.members as string[]).includes(rigId),
  )
  if (!group) {
    return {
      gapTamTai: false,
      namTamTai: null,
      nhan: 'Tốt',
      mucDo: 'tot',
      giaiThich: `Không xác định được nhóm tam hợp cho ${CON_GIAP_TEN[rigId]}.`,
    }
  }

  const epoch = epochTuNhom(group.nam)
  const namTamTai = chuKyTamTai(epoch, namXem)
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
