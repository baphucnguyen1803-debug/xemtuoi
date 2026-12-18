import { KICH_THUOC, LOGO_W, SAFE, type KhoThiep } from './types'

const MARGIN_TRONG_DAI = 12

/** Tách vế câu đối thành từng chữ (theo khoảng trắng). */
export function tachChu(ve: string): string[] {
  return ve.trim().split(/\s+/).filter(Boolean)
}

export type MeasureFn = (text: string, fontSize: number) => number

/**
 * Bố cục dải câu đối: 7 chữ xếp dọc, không chạm dòng Gửi/Từ và vùng logo.
 * Tự giảm cỡ chữ hoặc nới dải để chữ rộng nhất vừa (chừa lề 12 px).
 */
export function layoutCauDoi(
  kho: KhoThiep,
  opts?: { ve1?: string; ve2?: string; measure?: MeasureFn },
) {
  const { w, h } = KICH_THUOC[kho]
  const logoH = Math.round((LOGO_W * 365) / 1011)
  const logoZoneTop = h - SAFE - logoH - 16
  const guiTuBlockH = 140
  const guiTuTop = logoZoneTop - guiTuBlockH
  const titleBottom = SAFE + 80
  const stripTop = titleBottom + 24
  const stripBottom = guiTuTop - 24
  const stripHeight = Math.max(200, stripBottom - stripTop)
  const maxWords = 7
  const lineHeight = stripHeight / maxWords

  let stripWidth = 160
  let fontSize = Math.floor(Math.min(stripWidth * 0.42, lineHeight * 0.72))

  const words = [...tachChu(opts?.ve1 ?? ''), ...tachChu(opts?.ve2 ?? '')]
  const widest = words.reduce((a, b) => (a.length >= b.length ? a : b), '')

  if (opts?.measure && widest) {
    const maxStrip = Math.floor((w - SAFE * 2 - 320) / 2) // chừa chỗ giữa cho con giáp
    // Giảm font trước
    while (fontSize > 18) {
      const ww = opts.measure(widest, fontSize)
      if (ww <= stripWidth - MARGIN_TRONG_DAI * 2) break
      fontSize -= 1
    }
    // Nếu vẫn rộng: nới dải
    let ww = opts.measure(widest, fontSize)
    while (ww > stripWidth - MARGIN_TRONG_DAI * 2 && stripWidth < maxStrip) {
      stripWidth = Math.min(maxStrip, stripWidth + 8)
      ww = opts.measure(widest, fontSize)
    }
    // Vẫn rộng: giảm font thêm
    while (ww > stripWidth - MARGIN_TRONG_DAI * 2 && fontSize > 14) {
      fontSize -= 1
      ww = opts.measure(widest, fontSize)
    }
  } else {
    fontSize = Math.floor(Math.min(stripWidth * 0.42, lineHeight * 0.72))
  }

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
    marginTrongDai: MARGIN_TRONG_DAI,
    widestWord: widest,
  }
}

/** Chiều cao cần để xếp hết các chữ dọc. */
export function doCaoChuDoc(soChu: number, lineHeight: number): number {
  return soChu * lineHeight
}

export function chuDaiNhatTrongDai(
  ve: string,
  kho: KhoThiep,
  measure?: MeasureFn,
): {
  words: string[]
  fits: boolean
  usedHeight: number
  stripHeight: number
  fontFitsWidth: boolean
} {
  const words = tachChu(ve)
  const layout = layoutCauDoi(kho, { ve1: ve, ve2: ve, measure })
  const usedHeight = doCaoChuDoc(words.length, layout.lineHeight)
  let fontFitsWidth = true
  if (measure && layout.widestWord) {
    const ww = measure(layout.widestWord, layout.fontSize)
    fontFitsWidth = ww <= layout.stripWidth - MARGIN_TRONG_DAI * 2
  }
  return {
    words,
    fits: words.length <= layout.maxWords && usedHeight <= layout.stripHeight + 0.5,
    usedHeight,
    stripHeight: layout.stripHeight,
    fontFitsWidth,
  }
}
