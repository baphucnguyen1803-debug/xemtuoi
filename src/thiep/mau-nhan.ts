/**
 * Màu nhấn trên thiệp (tiêu đề, tên Gửi, chữ ký, đĩa sau con giáp, viền).
 * Ảnh nền giữ nguyên; chữ luôn đạt tương phản ≥ 4.5:1 với nền của mẫu.
 */

import { NEN_MOI } from './mau-nen-moi'
import type { MauThiepId } from './types'

/** Màu trung bình vùng chữ của ảnh nền (đo từ public/nen-thiep/*.webp). */
export const NEN_DAI_DIEN: Record<MauThiepId, string> = {
  'troi-xanh-mai-vang': '#95D8FC',
  'cau-doi': '#FCF0E2',
  'bao-li-xi': '#DE2C1F',
  'kinh-lup': '#85D0F7',
  'giao-thua': '#1B366C',
  'tem-thu': '#F9ECDB',
  'son-mai': NEN_MOI['son-mai'].nenDaiDien,
  'dong-ho': NEN_MOI['dong-ho'].nenDaiDien,
  'hoi-an': NEN_MOI['hoi-an'].nenDaiDien,
  'gom-lam': NEN_MOI['gom-lam'].nenDaiDien,
  'lua-theu': NEN_MOI['lua-theu'].nenDaiDien,
  'mai-nam-bo': NEN_MOI['mai-nam-bo'].nenDaiDien,
}

export const TUONG_PHAN_TOI_THIEU = 4.5

type Rgb = [number, number, number]

export function hexToRgb(hex: string): Rgb {
  let h = hex.trim().replace(/^#/, '')
  if (h.length === 3) h = [...h].map((c) => c + c).join('')
  const n = Number.parseInt(h.slice(0, 6), 16)
  if (!Number.isFinite(n)) throw new Error(`Mã màu không hợp lệ: ${hex}`)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function rgbToHex([r, g, b]: Rgb): string {
  const to = (v: number) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase()
}

/** Trộn a với b, t = 0 → a, t = 1 → b. */
export function tronMau(a: string, b: string, t: number): string {
  const x = hexToRgb(a)
  const y = hexToRgb(b)
  return rgbToHex([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * t) as Rgb)
}

/** Độ chói tương đối theo WCAG 2.1. */
export function doChoi(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function tuongPhan(a: string, b: string): number {
  const la = doChoi(a)
  const lb = doChoi(b)
  const [sang, toi] = la > lb ? [la, lb] : [lb, la]
  return (sang + 0.05) / (toi + 0.05)
}

/**
 * Làm đậm hoặc nhạt màu (ít nhất có thể) cho tới khi tương phản với nền ≥ min.
 * Giữ nguyên nếu đã đạt.
 */
export function datTuongPhan(hex: string, nen: string, min = TUONG_PHAN_TOI_THIEU): string {
  const goc = rgbToHex(hexToRgb(hex))
  if (tuongPhan(goc, nen) >= min) return goc
  for (let i = 1; i <= 100; i++) {
    const t = i / 100
    const dam = tronMau(goc, '#000000', t)
    const nhat = tronMau(goc, '#FFFFFF', t)
    const okDam = tuongPhan(dam, nen) >= min
    const okNhat = tuongPhan(nhat, nen) >= min
    if (okDam && okNhat) return tuongPhan(dam, nen) >= tuongPhan(nhat, nen) ? dam : nhat
    if (okDam) return dam
    if (okNhat) return nhat
  }
  return tuongPhan('#000000', nen) >= tuongPhan('#FFFFFF', nen) ? '#000000' : '#FFFFFF'
}

export type MauNhanVe = {
  /** Tiêu đề dòng 1, tên Gửi, chữ ký. */
  chu: string
  /** Tiêu đề dòng 2 (mẫu có tiêu đề hai màu). */
  chu2: string
  /** Đĩa / vầng sáng sau con giáp: sáng → đậm. */
  dia: [string, string, string]
  /** Viền quanh đĩa, từ trong ra ngoài. */
  vien: [string, string, string]
  /** Màu vầng sáng (sẽ dùng với độ trong). */
  quang: string
}

/** Đủ 3 màu: thiếu thì lấy sắc đậm / nhạt của màu đầu. */
export function du3Mau(mau: string[]): [string, string, string] {
  const goc = mau.filter(Boolean).map((m) => rgbToHex(hexToRgb(m)))
  if (goc.length === 0) throw new Error('Bảng màu trống')
  const a = goc[0]
  const b = goc[1] ?? tronMau(a, '#000000', 0.3)
  const c = goc[2] ?? tronMau(a, '#FFFFFF', 0.45)
  return [a, b, c]
}

/** Màu nhấn cho từng mẫu: chữ chọn màu tương phản tốt nhất trong bảng rồi chỉnh cho đạt. */
export function mauNhanChoMau(mau: string[], mauThiep: MauThiepId): MauNhanVe {
  const bang = du3Mau(mau)
  const nen = NEN_DAI_DIEN[mauThiep]
  // Ưu tiên màu đứng đầu bảng nếu đã đủ tương phản (giữ nguyên sắc, ví dụ vàng kim trên nền xanh đậm);
  // màu nào chưa đạt thì xếp sau theo độ tương phản cao nhất rồi mới chỉnh.
  const dat = bang.filter((m) => tuongPhan(m, nen) >= TUONG_PHAN_TOI_THIEU)
  const chua = bang
    .filter((m) => tuongPhan(m, nen) < TUONG_PHAN_TOI_THIEU)
    .sort((x, y) => tuongPhan(y, nen) - tuongPhan(x, nen))
  const xep = [...dat, ...chua]
  const chu = datTuongPhan(xep[0], nen)
  const chu2 = datTuongPhan(xep[1], nen)
  const [p0, p1, p2] = bang
  return {
    chu,
    chu2,
    dia: [tronMau(p0, '#FFFFFF', 0.82), tronMau(p0, '#FFFFFF', 0.55), tronMau(p1, '#FFFFFF', 0.25)],
    vien: [tronMau(p0, '#000000', 0.1), tronMau(p1, '#000000', 0.35), tronMau(p2, '#FFFFFF', 0.5)],
    quang: p0,
  }
}

/** "#RRGGBB" + độ trong → "rgba(...)". */
export function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex)
  return `rgba(${r},${g},${b},${alpha})`
}
