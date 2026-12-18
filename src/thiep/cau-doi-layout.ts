import { KICH_THUOC, LOGO_W, SAFE, type KhoThiep } from './types'

const MARGIN_TRONG_DAI = 12
/** Dải đỏ kết thúc trên dòng Gửi ít nhất 32 px */
export const GAP_STRIP_GUI = 32
/** Font chữ trong dải tối thiểu (ưu tiên nới dải thay vì thu chữ) */
export const MIN_STRIP_FONT = 44
/** Chiều rộng dải tối thiểu khổ story */
export const MIN_STRIP_WIDTH_STORY = 200

/** Tách vế câu đối thành từng chữ (theo khoảng trắng). */
export function tachChu(ve: string): string[] {
  return ve.trim().split(/\s+/).filter(Boolean)
}

export type MeasureFn = (text: string, fontSize: number) => number

/**
 * Bố cục dải câu đối: 7 chữ xếp dọc, không chạm dòng Gửi/Từ và vùng logo.
 * Ưu tiên nới dải rộng (story ≥ 200 px) để giữ cỡ chữ ≥ 44; chỉ giảm font khi hết chỗ.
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
  const stripBottom = guiTuTop - GAP_STRIP_GUI
  const stripHeight = Math.max(200, stripBottom - stripTop)
  const maxWords = 7
  const lineHeight = stripHeight / maxWords

  // Chừa chỗ giữa cho con giáp (~280–320)
  const maxStrip = Math.floor((w - SAFE * 2 - (kho === 'story' ? 280 : 240)) / 2)
  let stripWidth = kho === 'story' ? MIN_STRIP_WIDTH_STORY : 180
  stripWidth = Math.min(stripWidth, maxStrip)

  let fontSize = Math.floor(Math.min(stripWidth * 0.42, lineHeight * 0.72, 56))
  // Ưu tiên giữ ≥ 44
  fontSize = Math.max(fontSize, Math.min(MIN_STRIP_FONT, Math.floor(lineHeight * 0.72)))

  const words = [...tachChu(opts?.ve1 ?? ''), ...tachChu(opts?.ve2 ?? '')]
  const widest = words.reduce((a, b) => (a.length >= b.length ? a : b), '')

  if (opts?.measure && widest) {
    // 1) Nới dải trước để giữ font ≥ 44
    let ww = opts.measure(widest, fontSize)
    while (ww > stripWidth - MARGIN_TRONG_DAI * 2 && stripWidth < maxStrip) {
      stripWidth = Math.min(maxStrip, stripWidth + 8)
      ww = opts.measure(widest, fontSize)
    }
    // 2) Nếu đã max strip mà vẫn rộng: giảm font (không xuống dưới 44 nếu còn chỗ theo chiều cao)
    while (ww > stripWidth - MARGIN_TRONG_DAI * 2 && fontSize > MIN_STRIP_FONT) {
      fontSize -= 1
      ww = opts.measure(widest, fontSize)
    }
    // 3) Vẫn rộng: buộc giảm dưới 44
    while (ww > stripWidth - MARGIN_TRONG_DAI * 2 && fontSize > 28) {
      fontSize -= 1
      ww = opts.measure(widest, fontSize)
    }
  } else {
    fontSize = Math.max(
      MIN_STRIP_FONT,
      Math.floor(Math.min(stripWidth * 0.42, lineHeight * 0.72)),
    )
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
    gapStripGui: GAP_STRIP_GUI,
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
  gapToGui: number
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
    gapToGui: layout.guiTuTop - layout.stripBottom,
  }
}
