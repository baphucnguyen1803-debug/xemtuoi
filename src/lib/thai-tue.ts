/**
 * Thái Tuế 2027 — nguồn không thống nhất (SPEC mục 4).
 * Phần lớn: Mùi, Sửu, Tý, Tuất. VTC News thêm Thìn.
 */

import type { RigId } from './rig'
import { CON_GIAP_TEN } from './rig'

export const THAI_TUE_2027_PHO_BIEN: RigId[] = ['mui', 'suu', 'tys', 'tuat']
export const THAI_TUE_2027_VTC_THEM: RigId[] = ['thin']

export type ThaiTueKetQua = {
  phamPhoBien: boolean
  phamTheoVtc: boolean
  nhan: 'Xấu' | 'Tốt'
  mucDo: 'xau' | 'tot'
  giaiThich: string
}

export function danhGiaThaiTue2027(rigId: RigId): ThaiTueKetQua {
  const phamPhoBien = THAI_TUE_2027_PHO_BIEN.includes(rigId)
  const ten = CON_GIAP_TEN[rigId]

  if (phamPhoBien) {
    return {
      phamPhoBien: true,
      phamTheoVtc: true,
      nhan: 'Xấu',
      mucDo: 'xau',
      giaiThich: `Tuổi ${ten} nằm trong danh sách phạm Thái Tuế 2027 theo phần lớn nguồn (CafeF, Znews, Thế Giới Di Động): Mùi, Sửu, Tý, Tuất.`,
    }
  }

  if (rigId === 'thin') {
    return {
      phamPhoBien: false,
      phamTheoVtc: true,
      nhan: 'Xấu',
      mucDo: 'xau',
      giaiThich:
        'VTC News ghi thêm tuổi Thìn phạm Thái Tuế 2027; các nguồn CafeF, Znews, Thế Giới Di Động không liệt kê Thìn. Web ghi cả hai phía.',
    }
  }

  return {
    phamPhoBien: false,
    phamTheoVtc: false,
    nhan: 'Tốt',
    mucDo: 'tot',
    giaiThich: `Tuổi ${ten} không nằm trong danh sách phạm Thái Tuế 2027 theo các nguồn đang dùng.`,
  }
}
