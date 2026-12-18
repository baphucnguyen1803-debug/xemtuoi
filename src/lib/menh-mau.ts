/**
 * Mệnh nạp âm + màu hợp theo ngũ hành (SPEC mục 5, 12).
 * Bảng 60 hoa giáp đầy đủ sẽ nằm trong data/tuoi-2027.json (file thật Claude giao 21/12).
 * Bản này đủ để test màu theo 5 hành và tra mệnh theo can chi năm.
 */

export type NguHanh = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho'

export const NGU_HANH_TEN: Record<NguHanh, string> = {
  kim: 'Kim',
  moc: 'Mộc',
  thuy: 'Thuỷ',
  hoa: 'Hoả',
  tho: 'Thổ',
}

/** Màu theo hành — SPEC mục 5 */
export const MAU_THEO_HANH: Record<NguHanh, string[]> = {
  kim: ['trắng', 'xám', 'ghi', 'bạc'],
  moc: ['xanh lá'],
  thuy: ['đen', 'xanh dương'],
  hoa: ['đỏ', 'cam', 'hồng', 'tím'],
  tho: ['vàng', 'nâu đất'],
}

const SINH: Record<NguHanh, NguHanh> = {
  kim: 'thuy',
  thuy: 'moc',
  moc: 'hoa',
  hoa: 'tho',
  tho: 'kim',
}

/** Hành sinh ra mệnh (tương sinh → màu hợp) */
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

/** Hành khắc mệnh */
const KHAC_MENH: Record<NguHanh, NguHanh> = {
  kim: 'hoa',
  moc: 'kim',
  thuy: 'tho',
  hoa: 'thuy',
  tho: 'moc',
}

/**
 * Bảng nạp âm rút gọn theo chỉ số năm trong chu kỳ 60.
 * Index = (lunarYear + 6) % 10 cho can? Thực tế nạp âm gắn cặp can-chi.
 * Dùng bảng 60 cố định theo (year + 56) % 60 — phổ biến với Hồ Ngọc Đức / lịch VN.
 */
const NAP_AM_60: Array<{ ten: string; hanh: NguHanh }> = [
  { ten: 'Hải Trung Kim', hanh: 'kim' },
  { ten: 'Hải Trung Kim', hanh: 'kim' },
  { ten: 'Lư Trung Hoả', hanh: 'hoa' },
  { ten: 'Lư Trung Hoả', hanh: 'hoa' },
  { ten: 'Đại Lâm Mộc', hanh: 'moc' },
  { ten: 'Đại Lâm Mộc', hanh: 'moc' },
  { ten: 'Lộ Bàng Thổ', hanh: 'tho' },
  { ten: 'Lộ Bàng Thổ', hanh: 'tho' },
  { ten: 'Kiếm Phong Kim', hanh: 'kim' },
  { ten: 'Kiếm Phong Kim', hanh: 'kim' },
  { ten: 'Sơn Đầu Hoả', hanh: 'hoa' },
  { ten: 'Sơn Đầu Hoả', hanh: 'hoa' },
  { ten: 'Giản Hạ Thuỷ', hanh: 'thuy' },
  { ten: 'Giản Hạ Thuỷ', hanh: 'thuy' },
  { ten: 'Thành Đầu Thổ', hanh: 'tho' },
  { ten: 'Thành Đầu Thổ', hanh: 'tho' },
  { ten: 'Bạch Lạp Kim', hanh: 'kim' },
  { ten: 'Bạch Lạp Kim', hanh: 'kim' },
  { ten: 'Dương Liễu Mộc', hanh: 'moc' },
  { ten: 'Dương Liễu Mộc', hanh: 'moc' },
  { ten: 'Tuyền Trung Thuỷ', hanh: 'thuy' },
  { ten: 'Tuyền Trung Thuỷ', hanh: 'thuy' },
  { ten: 'Ốc Thượng Thổ', hanh: 'tho' },
  { ten: 'Ốc Thượng Thổ', hanh: 'tho' },
  { ten: 'Tích Lịch Hoả', hanh: 'hoa' },
  { ten: 'Tích Lịch Hoả', hanh: 'hoa' },
  { ten: 'Tùng Bách Mộc', hanh: 'moc' },
  { ten: 'Tùng Bách Mộc', hanh: 'moc' },
  { ten: 'Trường Lưu Thuỷ', hanh: 'thuy' },
  { ten: 'Trường Lưu Thuỷ', hanh: 'thuy' },
  { ten: 'Sa Trung Kim', hanh: 'kim' },
  { ten: 'Sa Trung Kim', hanh: 'kim' },
  { ten: 'Sơn Hạ Hoả', hanh: 'hoa' },
  { ten: 'Sơn Hạ Hoả', hanh: 'hoa' },
  { ten: 'Bình Địa Mộc', hanh: 'moc' },
  { ten: 'Bình Địa Mộc', hanh: 'moc' },
  { ten: 'Bích Thượng Thổ', hanh: 'tho' },
  { ten: 'Bích Thượng Thổ', hanh: 'tho' },
  { ten: 'Kim Bạch Kim', hanh: 'kim' },
  { ten: 'Kim Bạch Kim', hanh: 'kim' },
  { ten: 'Phú Đăng Hoả', hanh: 'hoa' },
  { ten: 'Phú Đăng Hoả', hanh: 'hoa' },
  { ten: 'Thiên Hà Thuỷ', hanh: 'thuy' },
  { ten: 'Thiên Hà Thuỷ', hanh: 'thuy' },
  { ten: 'Đại Trạch Thổ', hanh: 'tho' },
  { ten: 'Đại Trạch Thổ', hanh: 'tho' },
  { ten: 'Thoa Xuyến Kim', hanh: 'kim' },
  { ten: 'Thoa Xuyến Kim', hanh: 'kim' },
  { ten: 'Tang Đố Mộc', hanh: 'moc' },
  { ten: 'Tang Đố Mộc', hanh: 'moc' },
  { ten: 'Đại Khê Thuỷ', hanh: 'thuy' },
  { ten: 'Đại Khê Thuỷ', hanh: 'thuy' },
  { ten: 'Sa Trung Thổ', hanh: 'tho' },
  { ten: 'Sa Trung Thổ', hanh: 'tho' },
  { ten: 'Thiên Thượng Hoả', hanh: 'hoa' },
  { ten: 'Thiên Thượng Hoả', hanh: 'hoa' },
  { ten: 'Thạch Lựu Mộc', hanh: 'moc' },
  { ten: 'Thạch Lựu Mộc', hanh: 'moc' },
  { ten: 'Đại Hải Thuỷ', hanh: 'thuy' },
  { ten: 'Đại Hải Thuỷ', hanh: 'thuy' },
]

/** Index 0 = Giáp Tý 1924… — (lunarYear - 1924) % 60 */
export function napAmTuNamAm(lunarYear: number): { ten: string; hanh: NguHanh } {
  const idx = ((lunarYear - 1924) % 60 + 60) % 60
  return NAP_AM_60[idx]
}

export type MauHopMenh = {
  banMenh: string[]
  tuongSinh: string[]
  hanChe: string[]
  hanh: NguHanh
  menhTen: string
}

export function mauHopTheoHanh(hanh: NguHanh, menhTen = ''): MauHopMenh {
  return {
    hanh,
    menhTen,
    banMenh: MAU_THEO_HANH[hanh],
    tuongSinh: MAU_THEO_HANH[SINH_RA[hanh]],
    hanChe: MAU_THEO_HANH[KHAC_MENH[hanh]],
  }
}

export function mauHopTheoNamAm(lunarYear: number): MauHopMenh {
  const nap = napAmTuNamAm(lunarYear)
  return mauHopTheoHanh(nap.hanh, nap.ten)
}

/** Năm Đinh Mùi 2027 → Thiên Hà Thuỷ (SPEC). */
export const NAM_2027_MENH = { ten: 'Thiên Hà Thuỷ', hanh: 'thuy' as NguHanh }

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
