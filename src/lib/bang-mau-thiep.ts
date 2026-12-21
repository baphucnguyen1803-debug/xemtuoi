/**
 * Bảng màu nhấn gợi ý cho thiệp theo tuổi người nhận.
 * Màu đọc từ mau_hop.theo_hanh + ma_mau_hien_thi trong data/tuoi-2027.json.
 */

import { hexMau } from './mau-swatch'
import { mauTheoHanh, napAmTuNamAm, NGU_HANH_TEN, type NguHanh } from './menh-mau'
import { CON_GIAP_TEN, type RigId } from './rig'
import { du3Mau } from '../thiep/mau-nhan'

/** Ngũ hành của địa chi (chủ kênh chốt 21/12/2026). */
export const HANH_DIA_CHI: Record<RigId, NguHanh> = {
  tys: 'thuy',
  hoi: 'thuy',
  dan: 'moc',
  mao: 'moc',
  tyr: 'hoa',
  ngo: 'hoa',
  than: 'kim',
  dau: 'kim',
  thin: 'tho',
  tuat: 'tho',
  suu: 'tho',
  mui: 'tho',
}

export type LoaiBangMau = 'goc' | 'ban-menh' | 'tuong-sinh' | 'ket-hop'

export type BangMau = {
  id: Exclude<LoaiBangMau, 'goc'>
  ten: string
  /** Tên màu trong data. */
  tenMau: string[]
  /** Đúng 3 mã màu để vẽ 3 chấm và tô thiệp. */
  mau: [string, string, string]
}

export type GoiYBangMau = {
  hanh: NguHanh
  /** "Theo tuổi Mùi · hành Thổ" hoặc "Theo mệnh Thiên Hà Thuỷ". */
  theo: string
  menhTen?: string
  bang: BangMau[]
}

export const NAM_SINH_MIN = 1900
export const NAM_SINH_MAX = 2027

export function namSinhHopLe(raw: string): number | null {
  const s = raw.trim()
  if (!/^\d{4}$/.test(s)) return null
  const n = Number(s)
  return n >= NAM_SINH_MIN && n <= NAM_SINH_MAX ? n : null
}

function taoBang(id: BangMau['id'], ten: string, tenMau: string[]): BangMau {
  const chon = tenMau.slice(0, 3)
  return { id, ten, tenMau: chon, mau: du3Mau(chon.map(hexMau)) }
}

/** 3 bảng màu: Bản mệnh, Tương sinh, Kết hợp. Có năm sinh thì theo mệnh nạp âm. */
export function goiYBangMau(rigId: RigId, namSinh?: number | null): GoiYBangMau {
  let hanh = HANH_DIA_CHI[rigId]
  let theo = `Theo tuổi ${CON_GIAP_TEN[rigId]} · hành ${NGU_HANH_TEN[hanh]}`
  let menhTen: string | undefined
  if (namSinh) {
    const nap = napAmTuNamAm(namSinh)
    hanh = nap.hanh
    menhTen = nap.ten
    theo = `Theo mệnh ${nap.ten}`
  }
  const { ban_menh, tuong_sinh } = mauTheoHanh(hanh)
  const ketHop = [ban_menh[0], tuong_sinh[0], ban_menh[1] ?? tuong_sinh[1]].filter(
    (m): m is string => Boolean(m),
  )
  return {
    hanh,
    theo,
    menhTen,
    bang: [
      taoBang('ban-menh', 'Bản mệnh', ban_menh),
      taoBang('tuong-sinh', 'Tương sinh', tuong_sinh),
      taoBang('ket-hop', 'Kết hợp', ketHop),
    ],
  }
}

/** Mã màu của bảng đang chọn; 'goc' → undefined (giữ màu mẫu). */
export function mauCuaBang(
  loai: LoaiBangMau,
  rigId: RigId,
  namSinh?: number | null,
): string[] | undefined {
  if (loai === 'goc') return undefined
  return goiYBangMau(rigId, namSinh).bang.find((b) => b.id === loai)?.mau
}
