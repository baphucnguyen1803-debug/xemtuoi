/**
 * Tuổi xông đất 2027 theo tuổi chủ nhà.
 * Nên mời: tam hợp hoặc nhị hợp với chủ nhà và không vướng hạn 2027.
 * Cân nhắc: hợp chủ nhà nhưng năm 2027 phạm Thái Tuế hoặc gặp Tam Tai.
 * Nên tránh: xung với chủ nhà; tuổi Sửu và Mùi thì nhà nào cũng tránh (data/tet-2027.json).
 */
import { namTheoConGiap } from '../lib/nam-theo-con-giap'
import { laTuoiThaiTue, quanHeGiua, tuoiTheoQuanHe } from '../lib/quan-he-dia-chi'
import { CON_GIAP_TEN, RIG_IDS, type RigId } from '../lib/rig'
import { danhGiaTamTai } from '../lib/tam-tai'
import { tet2027 } from './du-lieu'

export type NguoiXongDat = { id: RigId; ten: string; lyDo: string; nam: number[] }
export type XongDat = { nenMoi: NguoiXongDat[]; canNhac: NguoiXongDat[]; nenTranh: NguoiXongDat[] }

/** Người lớn, thường được mời xông đất: sinh 1950–2009. */
const namSinh = (id: RigId) => namTheoConGiap(id).filter((n) => n >= 1950 && n <= 2009)

export function tuoiXongDat(chuNha: RigId): XongDat {
  const tranhMoiNha = tet2027.xong_dat.tranh_moi_nha
  const kq: XongDat = { nenMoi: [], canNhac: [], nenTranh: [] }
  const them = (nhom: NguoiXongDat[], id: RigId, lyDo: string) =>
    nhom.push({ id, ten: CON_GIAP_TEN[id], lyDo, nam: namSinh(id) })
  const xung = tuoiTheoQuanHe(chuNha, 'xung')[0]

  for (const id of RIG_IDS) {
    const lyDoTranh = [
      id === xung ? `Xung với chủ nhà tuổi ${CON_GIAP_TEN[chuNha]}` : '',
      tranhMoiNha[id] ?? '',
    ].filter(Boolean)
    if (lyDoTranh.length) {
      them(kq.nenTranh, id, lyDoTranh.map((l, i) => (i ? l.charAt(0).toLowerCase() + l.slice(1) : l)).join(', '))
      continue
    }
    const qh = quanHeGiua(chuNha, id)
    if (qh !== 'tam-hop' && qh !== 'nhi-hop') continue
    const hop = qh === 'tam-hop' ? 'Tam hợp' : 'Nhị hợp'
    if (laTuoiThaiTue(id)) them(kq.canNhac, id, `${hop}, nhưng năm nay phạm Thái Tuế`)
    else if (danhGiaTamTai(id, 2027).gapTamTai) them(kq.canNhac, id, `${hop}, nhưng năm nay gặp Tam Tai`)
    else them(kq.nenMoi, id, `${hop} với chủ nhà`)
  }
  return kq
}
