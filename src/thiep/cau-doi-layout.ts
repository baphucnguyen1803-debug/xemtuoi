import { KICH_THUOC, LOGO_W, SAFE, type KhoThiep } from './types'

/** Tách vế câu đối thành từng chữ (theo khoảng trắng). */
export function tachChu(ve: string): string[] {
  return ve.trim().split(/\s+/).filter(Boolean)
}

/**
 * Bố cục dải câu đối: 7 chữ xếp dọc, không chạm dòng Gửi/Từ và vùng logo.
 */
export function layoutCauDoi(kho: KhoThiep) {
  const { w, h } = KICH_THUOC[kho]
  const logoH = Math.round((LOGO_W * 365) / 1011)
  const logoZoneTop = h - SAFE - logoH - 16
  // Dòng Gửi/Từ nằm phía trên vùng logo
  const guiTuBlockH = 120
  const guiTuTop = logoZoneTop - guiTuBlockH
  const titleBottom = SAFE + 80
  const stripTop = titleBottom + 24
  const stripBottom = guiTuTop - 24
  const stripHeight = Math.max(200, stripBottom - stripTop)
  const stripWidth = 160
  const maxWords = 7
  const lineHeight = stripHeight / maxWords
  // Cỡ chữ vừa một chữ trong bề ngang dải và khoảng cách dọc
  const fontSize = Math.floor(Math.min(stripWidth * 0.42, lineHeight * 0.72))
  const textStartY = stripTop + lineHeight / 2

  return {
    w,
    h,
    stripTop,
    stripBottom,
    stripHeight,
    stripWidth,
    stripLeftX: SAFE,
    stripRightX: w - SAFE - stripWidth,
    guiTuTop,
    maxWords,
    lineHeight,
    fontSize,
    textStartY,
  }
}

/** Chiều cao cần để xếp hết các chữ dọc. */
export function doCaoChuDoc(soChu: number, lineHeight: number): number {
  return soChu * lineHeight
}

export function chuDaiNhatTrongDai(ve: string, kho: KhoThiep): {
  words: string[]
  fits: boolean
  usedHeight: number
  stripHeight: number
} {
  const words = tachChu(ve)
  const layout = layoutCauDoi(kho)
  const usedHeight = doCaoChuDoc(words.length, layout.lineHeight)
  return {
    words,
    fits: words.length <= layout.maxWords && usedHeight <= layout.stripHeight + 0.5,
    usedHeight,
    stripHeight: layout.stripHeight,
  }
}
