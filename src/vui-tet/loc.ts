/** Rút lộc: mỗi ngày một câu. Máy chỉ nhớ ngày rút, số câu và con giáp; không có tên hay năm sinh. */
import { ngayTheoGioVietNam } from '../lib/dem-nguoc-tet'
import { RIG_IDS, isRigId, type RigId } from '../lib/rig'
import { vuiTet } from './du-lieu'

export const KEY_LOC = 'xemtuoi-loc'
export type LocHomNay = { ngay: string; so: number; rigId: RigId }

export function maNgay(now: Date = new Date()): string {
  const { year, month, day } = ngayTheoGioVietNam(now)
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function docDaLuu(): LocHomNay | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY_LOC) ?? 'null') as LocHomNay | null
    return v && typeof v.ngay === 'string' && vuiTet.loc[v.so] && isRigId(v.rigId) ? v : null
  } catch {
    return null // trình duyệt chặn bộ nhớ: coi như chưa rút
  }
}

/** Lộc đã rút hôm nay, hoặc null. */
export function locHomNay(now: Date = new Date()): LocHomNay | null {
  const v = docDaLuu()
  return v?.ngay === maNgay(now) ? v : null
}

export function rutLoc(now: Date = new Date(), ngauNhien: () => number = Math.random): LocHomNay {
  const cu = docDaLuu()
  const n = vuiTet.loc.length
  let so = Math.floor(ngauNhien() * n)
  if (so === cu?.so) so = (so + 1) % n // không trùng câu hôm trước
  const moi: LocHomNay = { ngay: maNgay(now), so, rigId: RIG_IDS[Math.floor(ngauNhien() * RIG_IDS.length)] }
  try {
    localStorage.setItem(KEY_LOC, JSON.stringify(moi))
  } catch {
    /* không lưu được thì vẫn cho xem */
  }
  return moi
}
