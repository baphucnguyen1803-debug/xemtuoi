/**
 * Mệnh nạp âm + màu hợp theo ngũ hành — đọc từ data/tuoi-2027.json.
 */

import { tuoiData, type NguHanh } from './tuoi-data'

export type { NguHanh }

export const NGU_HANH_TEN: Record<NguHanh, string> = {
  kim: 'Kim',
  moc: 'Mộc',
  thuy: 'Thuỷ',
  hoa: 'Hoả',
  tho: 'Thổ',
}

const SINH: Record<NguHanh, NguHanh> = {
  kim: 'thuy',
  thuy: 'moc',
  moc: 'hoa',
  hoa: 'tho',
  tho: 'kim',
}

const SINH_RA: Record<NguHanh, NguHanh> = {
  thuy: 'kim',
  moc: 'thuy',
  hoa: 'moc',
  tho: 'hoa',
  kim: 'tho',
}

const KHAC: Record<NguHanh, NguHanh> = {
  moc: 'tho',
  tho: 'thuy',
  thuy: 'hoa',
  hoa: 'kim',
  kim: 'moc',
}

const KHAC_MENH: Record<NguHanh, NguHanh> = {
  kim: 'hoa',
  moc: 'kim',
  thuy: 'tho',
  hoa: 'thuy',
  tho: 'moc',
}

/** Màu theo hành — ưu tiên bảng trong data, fallback SPEC. */
export function mauTheoHanh(hanh: NguHanh): {
  ban_menh: string[]
  tuong_sinh: string[]
  han_che: string[]
} {
  return tuoiData.mau_hop.theo_hanh[hanh]
}

export type NapAmKetQua = {
  ten: string
  nghia: string
  hanh: NguHanh
  canChi: string
}

/** Tra nạp âm theo năm âm lịch từ nap_am_60.bang. */
export function napAmTuNamAm(lunarYear: number): NapAmKetQua {
  const dong = tuoiData.nap_am_60.bang.find((b) => b.nam_sinh.includes(lunarYear))
  if (dong) {
    return {
      ten: dong.nap_am,
      nghia: dong.nghia,
      hanh: dong.hanh,
      canChi: dong.can_chi,
    }
  }
  // Fallback theo chỉ số chu kỳ 60 nếu năm ngoài danh sách mẫu trong bang
  const idx = ((lunarYear - 1924) % 60 + 60) % 60
  const byIdx = tuoiData.nap_am_60.bang[idx]
  if (!byIdx) {
    throw new Error(`Thiếu nạp âm cho năm ${lunarYear}`)
  }
  return {
    ten: byIdx.nap_am,
    nghia: byIdx.nghia,
    hanh: byIdx.hanh,
    canChi: byIdx.can_chi,
  }
}

export type MauHopMenh = {
  banMenh: string[]
  tuongSinh: string[]
  hanChe: string[]
  hanh: NguHanh
  menhTen: string
  menhNghia: string
}

export function mauHopTheoHanh(
  hanh: NguHanh,
  menhTen = '',
  menhNghia = '',
): MauHopMenh {
  const bang = mauTheoHanh(hanh)
  return {
    hanh,
    menhTen,
    menhNghia,
    banMenh: bang.ban_menh,
    tuongSinh: bang.tuong_sinh,
    hanChe: bang.han_che,
  }
}

export function mauHopTheoNamAm(lunarYear: number): MauHopMenh {
  const nap = napAmTuNamAm(lunarYear)
  return mauHopTheoHanh(nap.hanh, nap.ten, nap.nghia)
}

/** Năm Đinh Mùi 2027 — từ menh_nam trong data. */
export const NAM_2027_MENH = {
  ten: tuoiData.menh_nam.ten,
  nghia: tuoiData.menh_nam.nghia ?? '',
  hanh: tuoiData.menh_nam.hanh,
}

export type QuanHeNam = 'sinh' | 'khac' | 'cung' | 'bi_khac' | 'sinh_ra'

export function quanHeVoiNam2027(hanhNguoi: NguHanh): QuanHeNam {
  const hanhNam = NAM_2027_MENH.hanh
  if (hanhNguoi === hanhNam) return 'cung'
  if (SINH[hanhNguoi] === hanhNam) return 'sinh'
  if (SINH[hanhNam] === hanhNguoi) return 'sinh_ra'
  if (KHAC[hanhNguoi] === hanhNam) return 'khac'
  if (KHAC[hanhNam] === hanhNguoi) return 'bi_khac'
  return 'cung'
}

export const NHAN_QUAN_HE_NAM: Record<QuanHeNam, string> = {
  sinh: 'Sinh (bạn sinh năm)',
  sinh_ra: 'Được năm sinh',
  khac: 'Khắc (bạn khắc năm)',
  bi_khac: 'Bị năm khắc',
  cung: 'Cùng hành',
}

export function nhanQuanHeNam(qh: QuanHeNam): string {
  return NHAN_QUAN_HE_NAM[qh]
}

/** Câu quan hệ viết thường, ví dụ: "Thổ khắc Thuỷ: theo dân gian, …" */
export function cauQuanHeNamThuong(hanhNguoi: NguHanh): string {
  const a = NGU_HANH_TEN[hanhNguoi]
  const b = NGU_HANH_TEN[NAM_2027_MENH.hanh]
  const qh = quanHeVoiNam2027(hanhNguoi)
  switch (qh) {
    case 'khac':
      return `${a} khắc ${b}: theo dân gian, mệnh của bạn khắc mệnh năm 2027.`
    case 'bi_khac':
      return `${b} khắc ${a}: theo dân gian, mệnh năm 2027 khắc mệnh của bạn.`
    case 'sinh':
      return `${a} sinh ${b}: theo dân gian, mệnh của bạn sinh mệnh năm 2027.`
    case 'sinh_ra':
      return `${b} sinh ${a}: theo dân gian, mệnh năm 2027 sinh mệnh của bạn.`
    default:
      return `${a} cùng hành ${b}: theo dân gian, mệnh của bạn cùng hành với năm 2027.`
  }
}

export { SINH, KHAC, SINH_RA, KHAC_MENH }

/** @deprecated — dùng mauTheoHanh */
export const MAU_THEO_HANH: Record<NguHanh, string[]> = {
  kim: mauTheoHanh('kim').ban_menh,
  moc: mauTheoHanh('moc').ban_menh,
  thuy: mauTheoHanh('thuy').ban_menh,
  hoa: mauTheoHanh('hoa').ban_menh,
  tho: mauTheoHanh('tho').ban_menh,
}
