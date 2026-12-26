/** Lịch mùng 1 tới Rằm tháng Giêng Đinh Mùi 2027, xem theo tuổi. */
import { quanHeGiua } from '../lib/quan-he-dia-chi'
import { CON_GIAP_TEN, RIG_IDS, type RigId } from '../lib/rig'
import { tet2027, type NgayTet } from './du-lieu'

export type NgayTheoTuoi = NgayTet & {
  chi: RigId
  hop: boolean
  xung: boolean
}

const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']

export function lichTheoTuoi(tuoi: RigId): NgayTheoTuoi[] {
  return tet2027.lich.ngay.map((n) => {
    const tenChi = n.can_chi.split(' ')[1]
    const chi = RIG_IDS.find((id) => CON_GIAP_TEN[id] === tenChi)!
    const qh = quanHeGiua(tuoi, chi)
    return { ...n, chi, hop: qh === 'tam-hop' || qh === 'nhi-hop', xung: qh === 'xung' }
  })
}

/** Tối đa 3 ngày: hoàng đạo, không xung tuổi, không Tam Nương hay Nguyệt Kỵ; ngày hợp tuổi xếp trước. */
export function ngayDep(ds: NgayTheoTuoi[]): NgayTheoTuoi[] {
  return ds
    .filter((n) => n.am <= 10 && n.hoang_dao && !n.xung && !n.kieng)
    .sort((a, b) => Number(b.hop) - Number(a.hop) || a.am - b.am)
    .slice(0, 3)
    .sort((a, b) => a.am - b.am)
}

export function tenNgayAm(am: number): string {
  return am === 15 ? 'Rằm tháng Giêng' : am <= 10 ? `Mùng ${am}` : `${am} tháng Giêng`
}

/** "Thứ Bảy 6/2" */
export function tenNgayDuong(duong: string): string {
  const [y, m, d] = duong.split('-').map(Number)
  return `${THU[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${d}/${m}`
}

/** Giờ hoàng đạo ban ngày (5h–21h), dạng "7–9h". Giờ khuya bỏ bớt cho gọn. */
export function gioBanNgay(gio: string[]): string[] {
  return gio
    .map((g) => RIG_IDS.findIndex((id) => CON_GIAP_TEN[id] === g))
    .filter((i) => i >= 3 && i <= 10)
    .map((i) => `${i * 2 - 1}–${i * 2 + 1}h`)
}
