/**
 * Sao chiếu mệnh theo bảng dư tuổi mụ ÷ 9 (SPEC mục 12).
 * Nguồn đối chiếu: xemlicham.com / ngaydep.com — chi tiết trong data/tuoi-2027.json.
 */

export type GioiTinh = 'nam' | 'nu'

export type MucDoSao = 'tot' | 'trung_binh' | 'xau'

export type SaoChieuMenh = {
  ten: string
  mucDo: MucDoSao
  nhan: 'Tốt' | 'Trung bình' | 'Xấu'
}

const SAO_NAM: Record<number, SaoChieuMenh> = {
  1: { ten: 'La Hầu', mucDo: 'xau', nhan: 'Xấu' },
  2: { ten: 'Thổ Tú', mucDo: 'trung_binh', nhan: 'Trung bình' },
  3: { ten: 'Thuỷ Diệu', mucDo: 'tot', nhan: 'Tốt' },
  4: { ten: 'Thái Bạch', mucDo: 'xau', nhan: 'Xấu' },
  5: { ten: 'Thái Dương', mucDo: 'tot', nhan: 'Tốt' },
  6: { ten: 'Vân Hớn', mucDo: 'xau', nhan: 'Xấu' },
  7: { ten: 'Kế Đô', mucDo: 'xau', nhan: 'Xấu' },
  8: { ten: 'Thái Âm', mucDo: 'tot', nhan: 'Tốt' },
  0: { ten: 'Mộc Đức', mucDo: 'tot', nhan: 'Tốt' },
}

const SAO_NU: Record<number, SaoChieuMenh> = {
  1: { ten: 'Kế Đô', mucDo: 'xau', nhan: 'Xấu' },
  2: { ten: 'Vân Hớn', mucDo: 'xau', nhan: 'Xấu' },
  3: { ten: 'Mộc Đức', mucDo: 'tot', nhan: 'Tốt' },
  4: { ten: 'Thái Âm', mucDo: 'tot', nhan: 'Tốt' },
  5: { ten: 'Thổ Tú', mucDo: 'trung_binh', nhan: 'Trung bình' },
  6: { ten: 'La Hầu', mucDo: 'xau', nhan: 'Xấu' },
  7: { ten: 'Thái Dương', mucDo: 'tot', nhan: 'Tốt' },
  8: { ten: 'Thái Bạch', mucDo: 'xau', nhan: 'Xấu' },
  0: { ten: 'Thuỷ Diệu', mucDo: 'tot', nhan: 'Tốt' },
}

export function duTuoiMu(tuoiMu: number): number {
  return ((tuoiMu % 9) + 9) % 9
}

export function saoChieuMenh(tuoiMu: number, gioiTinh: GioiTinh): SaoChieuMenh {
  const du = duTuoiMu(tuoiMu)
  return gioiTinh === 'nam' ? SAO_NAM[du] : SAO_NU[du]
}

/** Dải sao các năm tới (ví dụ 2027–2034). */
export function daiSao(
  lunarYear: number,
  gioiTinh: GioiTinh,
  fromYear: number,
  toYear: number,
): Array<{ nam: number; tuoiMu: number; sao: SaoChieuMenh }> {
  const out = []
  for (let nam = fromYear; nam <= toYear; nam++) {
    const tuoiMu = nam - lunarYear + 1
    out.push({ nam, tuoiMu, sao: saoChieuMenh(tuoiMu, gioiTinh) })
  }
  return out
}
