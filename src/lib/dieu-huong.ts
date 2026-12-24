import type { GioiTinh } from './sao-chieu-menh'
import { isRigId, type RigId } from './rig'

export function parseGioi(raw: string | null): GioiTinh | null {
  if (raw === 'nam' || raw === 'nu') return raw
  return null
}

export function parseNamSinh(raw: string | null): number | null {
  if (!raw || !/^\d{4}$/.test(raw)) return null
  const n = Number(raw)
  if (!Number.isInteger(n) || n < 1930 || n > 2026) return null
  return n
}

export function parseGiap(raw: string | null): RigId | null {
  return raw && isRigId(raw) ? raw : null
}

/** URL M1 điền sẵn năm + giới tính; giap: hiện sẵn các năm của con giáp đó; amLich: năm chọn từ chip (âm lịch). */
export function urlNamSinh(
  nam?: number | string | null,
  gioi?: GioiTinh | null,
  giap?: RigId | null,
  amLich = false,
): string {
  const p = new URLSearchParams()
  if (giap) p.set('giap', giap)
  if (nam != null && String(nam).length > 0) p.set('nam', String(nam))
  if (gioi) p.set('gioi', gioi)
  if (amLich) p.set('amLich', '1')
  const q = p.toString()
  return q ? `/nam-sinh?${q}` : '/nam-sinh'
}

/** Route bước hỏi trước/sau Tết. */
export function urlNamSinhThang(nam: number, gioi: GioiTinh): string {
  const p = new URLSearchParams({ nam: String(nam), gioi })
  return `/nam-sinh/thang?${p.toString()}`
}

/** Chọn thẳng năm âm lịch từ chip con giáp: không hỏi tháng, vào kết quả luôn. */
export function urlKetQuaAmLich(namAm: number, gioi: GioiTinh): string {
  const p = new URLSearchParams({ nam: String(namAm), gioi, truocTet: '0', amLich: '1' })
  return `/ket-qua?${p.toString()}`
}

export function urlSuaNamSinh(nam: number, gioi: GioiTinh): string {
  return urlNamSinh(nam, gioi)
}

/**
 * Có trang trước trong web này hay không.
 * React Router gắn `idx` vào history.state; idx > 0 nghĩa là đã đi trong app.
 */
export function coTrangTruocTrongWeb(
  historyState: unknown = typeof window !== 'undefined' ? window.history.state : null,
): boolean {
  if (!historyState || typeof historyState !== 'object') return false
  const idx = (historyState as { idx?: unknown }).idx
  return typeof idx === 'number' && idx > 0
}

export function dichQuayLai(historyState?: unknown): string | 'back' {
  return coTrangTruocTrongWeb(historyState) ? 'back' : '/'
}

export type MucCachTinh = 'sao' | 'thai-tue' | 'tam-tai' | 'menh'

export type MucCachTinhDayDu = MucCachTinh | 'am-lich'

/** /cach-tinh, kèm năm sinh/giới tính (query của kết quả) để ví dụ theo đúng người xem. */
export function urlCachTinh(muc?: MucCachTinhDayDu, search?: string): string {
  const q = search ? `?${search.replace(/^\?/, '')}` : ''
  return `/cach-tinh${q}${muc ? `#${muc}` : ''}`
}
