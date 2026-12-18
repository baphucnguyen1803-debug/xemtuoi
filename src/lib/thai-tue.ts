/**
 * Thái Tuế 2027 — đọc pho_bien / vtc_them / quan_he từ data (SPEC mục 0, 4).
 */

import type { RigId } from './rig'
import { CON_GIAP_TEN } from './rig'
import { tuoiData } from './tuoi-data'

export type ThaiTueKetQua = {
  phamPhoBien: boolean
  phamTheoVtc: boolean
  /** Kiểu quan hệ từ data, hoặc "Không phạm" */
  quanHe: string | null
  /** Dòng tóm tắt trên M2 */
  tomTat: string
  nhan: 'Tốt' | 'Trung bình' | 'Xấu'
  mucDo: 'tot' | 'trung_binh' | 'xau'
  giaiThich: string
}

export function danhGiaThaiTue2027(rigId: RigId): ThaiTueKetQua {
  const { pho_bien, vtc_them, quan_he, khac_biet_nguon } = tuoiData.thai_tue_2027
  const phamPhoBien = pho_bien.includes(rigId)
  const quanHe = quan_he[rigId] ?? null
  const ten = CON_GIAP_TEN[rigId]

  if (phamPhoBien) {
    return {
      phamPhoBien: true,
      phamTheoVtc: true,
      quanHe,
      tomTat: quanHe ?? 'Phạm Thái Tuế (đa số nguồn)',
      nhan: 'Xấu',
      mucDo: 'xau',
      giaiThich: quanHe
        ? `Tuổi ${ten}: ${quanHe}. Theo phần lớn nguồn (CafeF, Znews, Thế Giới Di Động).`
        : `Tuổi ${ten} nằm trong danh sách phạm Thái Tuế 2027 theo phần lớn nguồn.`,
    }
  }

  if (vtc_them.includes(rigId)) {
    return {
      phamPhoBien: false,
      phamTheoVtc: true,
      quanHe,
      tomTat: quanHe ?? 'Nguồn khác nhau',
      nhan: 'Trung bình',
      mucDo: 'trung_binh',
      giaiThich:
        khac_biet_nguon ??
        'Một số nguồn ghi tuổi này phạm Thái Tuế; nguồn khác không ghi. Web nêu cả hai phía.',
    }
  }

  return {
    phamPhoBien: false,
    phamTheoVtc: false,
    quanHe: null,
    tomTat: 'Không phạm',
    nhan: 'Tốt',
    mucDo: 'tot',
    giaiThich: `Tuổi ${ten} không nằm trong danh sách phạm Thái Tuế 2027 theo các nguồn đang dùng.`,
  }
}
