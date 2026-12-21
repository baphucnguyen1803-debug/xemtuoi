import { tetSolarDate } from './amlich'

const MUI_GIO_VN = 'Asia/Ho_Chi_Minh'
const NAM_TET = 2027

/** Ngày (năm, tháng, ngày) hiện tại theo giờ Việt Nam, không phụ thuộc múi giờ máy. */
export function ngayTheoGioVietNam(now: Date): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: MUI_GIO_VN,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const lay = (loai: string) => Number(parts.find((p) => p.type === loai)?.value)
  return { year: lay('year'), month: lay('month'), day: lay('day') }
}

export type DemNguocTet = {
  /** Số ngày còn lại tới mùng 1 Tết; 0 hoặc âm = đã tới Tết. */
  conNgay: number
  chu: string
}

/** "Còn N ngày đến Tết Đinh Mùi"; từ mùng 1 Tết (6/2/2027) trở đi: "Năm mới Đinh Mùi 2027". */
export function demNguocTet(now: Date = new Date()): DemNguocTet {
  const tet = tetSolarDate(NAM_TET) // mùng 1 Tết Đinh Mùi, đọc từ lịch âm
  const homNay = ngayTheoGioVietNam(now)
  const ms =
    Date.UTC(tet.year, tet.month - 1, tet.day) - Date.UTC(homNay.year, homNay.month - 1, homNay.day)
  const conNgay = Math.round(ms / 86_400_000)
  if (conNgay <= 0) return { conNgay, chu: 'Năm mới Đinh Mùi 2027' }
  return { conNgay, chu: `Còn ${conNgay} ngày đến Tết Đinh Mùi` }
}
