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
  /** namSinh là năm âm lịch người xem chọn thẳng (không biết tháng). */
  amLich: boolean
  /** Người xem sinh trước mùng 1 Tết của năm dương lịch đó. */
  truocTet: boolean
  /** Người xem chọn "sinh từ tháng 3 trở đi". */
  thang3: boolean
  /** Người xem chọn "Tôi không nhớ" (không biết tháng). */
  khongNho: boolean
  /** Đã biết tháng sinh (đã chọn trước/sau Tết hoặc từ tháng 3). */
  bietThang: boolean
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

function khongRo2(params: URLSearchParams): boolean {
  return params.get('thang3') !== '1' && params.get('khongNho') === '1'
}

export function viDuCachTinh(params: URLSearchParams): ViDuCachTinh {
  const nam = Number(params.get('nam'))
  const caNhan = params.get('nam') != null && Number.isInteger(nam) && nam >= 1930 && nam <= 2026
  const namSinh = caNhan ? nam : NAM_VI_DU
  const g = params.get('gioi')
  const gioi: GioiTinh | null = caNhan && (g === 'nam' || g === 'nu') ? g : null
  const amLich = caNhan && params.get('amLich') === '1'
  const khongRo = amLich || params.get('thang3') === '1' || params.get('khongNho') === '1'
  const truocTet = caNhan && !khongRo && params.get('truocTet') === '1'
  const lunarYear = lunarYearFromBirth({ solarYear: namSinh, beforeTet: truocTet })
  const tm = tuoiMu(lunarYear, 2027)
  const tet = tetSolarDate(namSinh)
  return {
    caNhan,
    namSinh,
    gioi,
    amLich,
    truocTet,
    thang3: caNhan && !amLich && params.get('thang3') === '1',
    khongNho: caNhan && !amLich && params.get('thang3') !== '1' && params.get('khongNho') === '1',
    bietThang: caNhan && !amLich && !khongRo2(params) && (params.get('thang3') === '1' || params.get('truocTet') != null),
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

/** Số ngày từ 1/1 tới ngày (d/m) của năm `nam` (1/1 = 0). */
export function ngayTrongNam(nam: number, ngay: number, thang: number): number {
  return Math.round((Date.UTC(nam, thang - 1, ngay) - Date.UTC(nam, 0, 1)) / 86400000)
}

export function soNgayTrongNam(nam: number): number {
  return (nam % 4 === 0 && nam % 100 !== 0) || nam % 400 === 0 ? 366 : 365
}

/** Vị trí (0–100) của một ngày trên thanh 1/1 → 31/12, tỉ lệ theo ngày trong năm. */
export function viTriTrenThanh(nam: number, ngay: number, thang: number): number {
  return (ngayTrongNam(nam, ngay, thang) / (soNgayTrongNam(nam) - 1)) * 100
}

/**
 * Chấm "Bạn" trên thanh năm: giữa khoảng thời gian người xem đã chọn.
 * Trước Tết: 1/1 → mùng 1 Tết; từ Tết: mùng 1 Tết → 28/2; từ tháng 3: 1/3 → 31/12; không nhớ hoặc chọn thẳng năm âm: không có.
 */
export function viTriBanTrenThanh(vd: ViDuCachTinh): number | null {
  if (!vd.caNhan || vd.khongNho || !vd.bietThang) return null
  const tet = viTriTrenThanh(vd.namSinh, vd.tet.day, vd.tet.month)
  const hetT2 = viTriTrenThanh(vd.namSinh, 28, 2)
  const dauT3 = viTriTrenThanh(vd.namSinh, 1, 3)
  if (vd.thang3) return (dauT3 + 100) / 2
  if (vd.truocTet) return tet / 2
  return (tet + Math.max(hetT2, tet)) / 2
}
