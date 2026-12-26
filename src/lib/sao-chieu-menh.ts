/**
 * Sao chiếu mệnh — tên từ bang_nam/bang_nu, mức độ từ sao[tên] trong data.
 */

import { tuoiData, type MucDoSao, type NhanMucDo } from './tuoi-data'

export type GioiTinh = 'nam' | 'nu'

export const TEN_GIOI: Record<GioiTinh, string> = { nam: 'Nam', nu: 'Nữ' }

export type SaoChieuMenh = {
  ten: string
  mucDo: MucDoSao
  nhan: NhanMucDo
  giaiThich: string
}

export function duTuoiMu(tuoiMu: number): number {
  return ((tuoiMu % 9) + 9) % 9
}

export function saoChieuMenh(tuoiMu: number, gioiTinh: GioiTinh): SaoChieuMenh {
  const du = String(duTuoiMu(tuoiMu))
  const bang =
    gioiTinh === 'nam'
      ? tuoiData.sao_chieu_menh.bang_nam
      : tuoiData.sao_chieu_menh.bang_nu
  const ten = bang[du]
  if (!ten) {
    throw new Error(`Không có sao cho dư ${du} (${gioiTinh})`)
  }
  const info = tuoiData.sao_chieu_menh.sao[ten]
  if (!info) {
    throw new Error(`Thiếu sao_chieu_menh.sao["${ten}"] trong data`)
  }
  return {
    ten,
    mucDo: info.muc_do,
    nhan: info.nhan,
    giaiThich: info.giai_thich,
  }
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
