/**
 * Quan hệ giữa hai con giáp bất kỳ trên vòng 12 con giáp (cho "Xem cả vòng").
 *
 * - Hội bạn thân (tam hợp): 4 nhóm lấy từ data (tam_tai.nhom[].members), mỗi nhóm cách nhau 4 địa chi.
 * - Cặp đôi hợp (nhị hợp), Đối nhau (xung), Hại: quy tắc cố định của 12 địa chi,
 *   tính từ thứ tự địa chi và đối chiếu bằng test với quan_he_mui trong data (Mùi: nhị hợp Ngọ,
 *   xung Sửu, hại Tý). Bảng cho các tuổi khác là mở rộng cùng quy tắc.
 *   Nguồn ghi trong data/tuoi-2027.json › quan_he_12_con_giap: xung và hại theo Thế Giới Di Động;
 *   nhị hợp là quy tắc cổ truyền, chưa có link nguồn (chủ kênh đã duyệt).
 * - Thái Tuế 2027: tuổi trong thai_tue_2027.pho_bien (không tính Thìn, nguồn chưa thống nhất).
 */

import { CON_GIAP_TEN, DIA_CHI_INDEX, RIG_IDS, type RigId } from './rig'
import { tuoiData } from './tuoi-data'

export type KieuQuanHe = 'tam-hop' | 'nhi-hop' | 'xung' | 'hai' | 'thai-tue'

export const NHOM_TAM_HOP: RigId[][] = tuoiData.tam_tai.nhom.map((g) => g.members as RigId[])

const THEO_CHI: RigId[] = [...RIG_IDS].sort((a, b) => DIA_CHI_INDEX[a] - DIA_CHI_INDEX[b])

function chi(i: number): RigId {
  return THEO_CHI[((i % 12) + 12) % 12]
}

/** Nhị hợp: hai chi có tổng chỉ số (Tý=1 … Hợi=12) bằng 3 (mod 12): Tý–Sửu, Dần–Hợi, Mão–Tuất, Thìn–Dậu, Tỵ–Thân, Ngọ–Mùi. */
function nhiHop(id: RigId): RigId {
  const i = DIA_CHI_INDEX[id]
  return chi(1 - i)
}

/** Xung: hai chi đối nhau, cách 6. */
function xung(id: RigId): RigId {
  return chi(DIA_CHI_INDEX[id] + 6)
}

/** Hại: Tý–Mùi, Sửu–Ngọ, Dần–Tỵ, Mão–Thìn, Thân–Hợi, Dậu–Tuất (tổng chỉ số, Tý=0, bằng 7 mod 12). */
function hai(id: RigId): RigId {
  return chi(7 - DIA_CHI_INDEX[id])
}

/** Các con giáp thuộc quan hệ `kieu` với `id`. Tam hợp gồm cả `id`; các quan hệ khác không gồm `id`. */
export function tuoiTheoQuanHe(id: RigId, kieu: KieuQuanHe): RigId[] {
  switch (kieu) {
    case 'tam-hop':
      return NHOM_TAM_HOP.find((g) => g.includes(id)) ?? [id]
    case 'nhi-hop':
      return [nhiHop(id)]
    case 'xung':
      return [xung(id)]
    case 'hai': {
      const h = hai(id)
      return h === id ? [] : [h]
    }
    case 'thai-tue':
      return tuoiData.thai_tue_2027.pho_bien as RigId[]
  }
}

/** Quan hệ của `khac` với `ban` (chỉ 4 quan hệ theo cặp; trùng tuổi trả về 'cung-tuoi'). */
export function quanHeGiua(ban: RigId, khac: RigId): KieuQuanHe | 'cung-tuoi' | 'khong' {
  if (ban === khac) return 'cung-tuoi'
  if (tuoiTheoQuanHe(ban, 'tam-hop').includes(khac)) return 'tam-hop'
  if (nhiHop(ban) === khac) return 'nhi-hop'
  if (xung(ban) === khac) return 'xung'
  if (hai(ban) === khac) return 'hai'
  return 'khong'
}

export function laTuoiThaiTue(id: RigId): boolean {
  return (tuoiData.thai_tue_2027.pho_bien as string[]).includes(id)
}

/**
 * Dòng dưới vòng khi chọn chip "Thái Tuế 2027": tuổi người xem có phạm hay không, và phạm kiểu nào
 * (lấy từ thai_tue_2027.quan_he trong data). Thìn: chỉ VTC News ghi, nên nói rõ nguồn thay vì khẳng định.
 */
export function cauThaiTueCuaBan(id: RigId): string {
  const ten = CON_GIAP_TEN[id]
  const t = tuoiData.thai_tue_2027
  if (!laTuoiThaiTue(id)) {
    if ((t.vtc_them as string[]).includes(id)) {
      return `Tuổi ${ten}: chỉ VTC News ghi là hình Thái Tuế 2027, các báo khác không ghi.`
    }
    return `Tuổi ${ten} không phạm Thái Tuế 2027.`
  }
  const goc = (t.quan_he as Record<string, string>)[id] ?? ''
  const kieu = goc.replace(/\s*\(.*\)\s*$/, '').replace(/\s*Thái Tuế\s*$/, '').toLowerCase()
  return `Tuổi ${ten} ${kieu} Thái Tuế 2027.`
}

/** Dòng dưới vòng khi chọn một chip: kết quả của chip đó cho tuổi người xem. */
export function cauChipCuaBan(ban: RigId, kieu: KieuQuanHe): string {
  if (kieu === 'thai-tue') return cauThaiTueCuaBan(ban)
  const ten = CON_GIAP_TEN[ban]
  const ds = (ids: RigId[]) => ids.map((id) => CON_GIAP_TEN[id]).join(' và ')
  const khac = tuoiTheoQuanHe(ban, kieu).filter((id) => id !== ban)
  switch (kieu) {
    case 'tam-hop':
      return `Hội bạn thân của tuổi ${ten}: ${ds(khac)} (tam hợp).`
    case 'nhi-hop':
      return `Cặp đôi hợp của tuổi ${ten}: ${ds(khac)} (nhị hợp).`
    case 'xung':
      return `Tuổi ${ten} đối nhau với tuổi ${ds(khac)} (xung).`
    default:
      return `Tuổi ${ten} dễ lệch nhịp với tuổi ${ds(khac)} (hại).`
  }
}

/** Một câu: quan hệ của tuổi người xem với con giáp vừa chạm, kèm lưu ý Thái Tuế nếu có. */
export function cauQuanHeVoiBan(ban: RigId, khac: RigId): string {
  const k = quanHeGiua(ban, khac)
  const tenKhac = CON_GIAP_TEN[khac]
  const tenBan = CON_GIAP_TEN[ban]
  let cau: string
  switch (k) {
    case 'cung-tuoi':
      cau = `Đây là tuổi ${tenBan} của bạn.`
      break
    case 'tam-hop':
      cau = `Tuổi ${tenKhac} cùng “hội bạn thân” với bạn (tuổi ${tenBan}) — Hợp.`
      break
    case 'nhi-hop':
      cau = `Tuổi ${tenKhac} và bạn (tuổi ${tenBan}) là cặp đôi hợp nhau — Hợp.`
      break
    case 'xung':
      cau = `Tuổi ${tenKhac} và bạn (tuổi ${tenBan}) đối nhau trên vòng 12 con giáp — Nên nhẹ nhàng.`
      break
    case 'hai':
      cau = `Tuổi ${tenKhac} và bạn (tuổi ${tenBan}) dễ lệch nhịp với nhau — Nên chậm lại một chút.`
      break
    default:
      cau = `Tuổi ${tenKhac} và bạn (tuổi ${tenBan}) không có quan hệ đặc biệt — Bình thường.`
  }
  if (laTuoiThaiTue(khac) && k !== 'cung-tuoi') cau += ` Tuổi ${tenKhac} cũng được nhắc ở Thái Tuế 2027.`
  return cau
}
