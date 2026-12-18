/**
 * Thái Tuế 2027 — nguồn không thống nhất (SPEC mục 0 nguyên tắc 2, mục 4).
 * Phần lớn: Mùi, Sửu, Tý, Tuất. VTC News ghi thêm Thìn.
 */

import type { RigId } from './rig'
import { CON_GIAP_TEN } from './rig'

export const THAI_TUE_2027_PHO_BIEN: RigId[] = ['mui', 'suu', 'tys', 'tuat']
export const THAI_TUE_2027_VTC_THEM: RigId[] = ['thin']

export type ThaiTueKetQua = {
  phamPhoBien: boolean
  phamTheoVtc: boolean
  /** Dòng tóm tắt trên M2 */
  tomTat: string
  nhan: 'Tốt' | 'Trung bình' | 'Xấu'
  mucDo: 'tot' | 'trung_binh' | 'xau'
  giaiThich: string
}

export function danhGiaThaiTue2027(rigId: RigId): ThaiTueKetQua {
  const phamPhoBien = THAI_TUE_2027_PHO_BIEN.includes(rigId)
  const ten = CON_GIAP_TEN[rigId]

  if (phamPhoBien) {
    return {
      phamPhoBien: true,
      phamTheoVtc: true,
      tomTat: 'Phạm Thái Tuế (đa số nguồn)',
      nhan: 'Xấu',
      mucDo: 'xau',
      giaiThich: `Tuổi ${ten} nằm trong danh sách phạm Thái Tuế 2027 theo phần lớn nguồn (CafeF, Znews, Thế Giới Di Động): Mùi, Sửu, Tý, Tuất.`,
    }
  }

  if (rigId === 'thin') {
    return {
      phamPhoBien: false,
      phamTheoVtc: true,
      tomTat: 'Nguồn khác nhau',
      nhan: 'Trung bình',
      mucDo: 'trung_binh',
      giaiThich:
        'VTC News ghi tuổi Thìn phạm Thái Tuế 2027; CafeF, Znews và Thế Giới Di Động không ghi Thìn. Web nêu cả hai phía, không chọn một bên.',
    }
  }

  return {
    phamPhoBien: false,
    phamTheoVtc: false,
    tomTat: 'Không phạm',
    nhan: 'Tốt',
    mucDo: 'tot',
    giaiThich: `Tuổi ${ten} không nằm trong danh sách phạm Thái Tuế 2027 theo các nguồn đang dùng.`,
  }
}
