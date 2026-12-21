/**
 * Ví dụ cho trang "Cách tính": lấy năm sinh/giới tính từ URL (cùng query với trang kết quả);
 * không có hoặc sai thì dùng ví dụ sinh năm 1995.
 */

import { canChiNam, lunarYearFromBirth, rigIdFromLunarYear, tetSolarDate, tuoiMu } from './amlich'
import { napAmTuNamAm, type NapAmKetQua } from './menh-mau'
import type { RigId } from './rig'
import { duTuoiMu, type GioiTinh } from './sao-chieu-menh'

export const NAM_VI_DU = 1995

export type ViDuCachTinh = {
  /** true = lấy theo năm sinh trên URL của người xem. */
  caNhan: boolean
  namSinh: number
  gioi: GioiTinh | null
  /** Người xem sinh trước mùng 1 Tết của năm dương lịch đó. */
  truocTet: boolean
  lunarYear: number
  rigId: RigId
  canChi: string
  /** Năm âm bắt đầu từ mùng 1 Tết của năm dương lịch namSinh. */
  namSauTet: { lunarYear: number; rigId: RigId; canChi: string }
  /** Năm âm trước đó (sinh trước mùng 1 Tết). */
  namTruoc: { lunarYear: number; rigId: RigId; canChi: string }
  tet: { day: number; month: number }
  tuoiMu: number
  du: number
  nap: NapAmKetQua
}

export function viDuCachTinh(params: URLSearchParams): ViDuCachTinh {
  const nam = Number(params.get('nam'))
  const caNhan = params.get('nam') != null && Number.isInteger(nam) && nam >= 1930 && nam <= 2026
  const namSinh = caNhan ? nam : NAM_VI_DU
  const g = params.get('gioi')
  const gioi: GioiTinh | null = caNhan && (g === 'nam' || g === 'nu') ? g : null
  const khongRo = params.get('thang3') === '1' || params.get('khongNho') === '1'
  const truocTet = caNhan && !khongRo && params.get('truocTet') === '1'
  const lunarYear = lunarYearFromBirth({ solarYear: namSinh, beforeTet: truocTet })
  const tm = tuoiMu(lunarYear, 2027)
  const tet = tetSolarDate(namSinh)
  return {
    caNhan,
    namSinh,
    gioi,
    truocTet,
    lunarYear,
    rigId: rigIdFromLunarYear(lunarYear),
    canChi: canChiNam(lunarYear).canChi,
    namSauTet: {
      lunarYear: namSinh,
      rigId: rigIdFromLunarYear(namSinh),
      canChi: canChiNam(namSinh).canChi,
    },
    namTruoc: {
      lunarYear: namSinh - 1,
      rigId: rigIdFromLunarYear(namSinh - 1),
      canChi: canChiNam(namSinh - 1).canChi,
    },
    tet: { day: tet.day, month: tet.month },
    tuoiMu: tm,
    du: duTuoiMu(tm),
    nap: napAmTuNamAm(lunarYear),
  }
}
