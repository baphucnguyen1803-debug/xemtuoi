import { KICH_THUOC, LOGO_W, SAFE, type KhoThiep, type MauThiepId } from './types'

export type MeasureFn = (text: string, fontPx: number, weight: 400 | 700) => number

export type ThiepChuInput = {
  kho: KhoThiep
  mau: MauThiepId
  gui: string
  tu: string
  loiChuc: string
  measure: MeasureFn
}

export type ThiepChuLayout = {
  w: number
  h: number
  /** Đáy vùng logo + tên miền (chữ không được vào dưới này) */
  textBottomLimit: number
  /** Giới hạn trên của khối chữ (dưới đáy con giáp) */
  textTopMin: number
  titleBottom: number
  giapCy: number
  giapSize: number
  giapBottom: number
  boxX: number
  boxW: number
  textX: number
  textW: number
  guiTuSize: number
  loiSize: number
  maxLoiLines: number
  guiY: number
  tuY: number
  loiY: number
  textBlockTop: number
  textBlockBottom: number
  textBlockH: number
  loiLines: string[]
  /** Biên nội dung cho bao-li-xi / tem-thu */
  contentInset: { top: number; bottom: number; left: number; right: number }
}

const GUI_TU_GAP = 16
const GUI_LOI_GAP = 24
const MIN_LOI = 42
const MIN_GUI = 36
const MIN_GIAP = 140
const GAP_GIAP_TEXT = 24
/** Vùng logo + tên miền: SAFE + ~logoH + padding ≈ 140 */
export const LOGO_ZONE_H = 140

function wrapLines(
  text: string,
  maxWidth: number,
  fontPx: number,
  measure: MeasureFn,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (measure(test, fontPx, 400) > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines.slice(0, maxLines)
}

function contentInsetFor(mau: MauThiepId, w: number, h: number) {
  if (mau === 'bao-li-xi') {
    // Hộp navy: x=80, y=200, w-160, h-boxY-200; stroke 10; chừa trong hộp
    const boxX = 80
    const boxY = 200
    const pad = 28
    return {
      top: boxY + pad + 56, // dưới tiêu đề trong hộp
      bottom: h - 200 - pad,
      left: boxX + pad,
      right: w - boxX - pad,
    }
  }
  if (mau === 'tem-thu') {
    // Khung: SAFE..w-SAFE, SAFE..h-SAFE-100; stroke 8
    const pad = 20
    return {
      top: SAFE + pad + 60,
      bottom: h - SAFE - 100 - pad,
      left: SAFE + pad,
      right: w - SAFE - pad,
    }
  }
  return {
    top: SAFE + 80,
    bottom: h - SAFE - LOGO_ZONE_H,
    left: SAFE + 24,
    right: w - SAFE - LOGO_W - 24,
  }
}

function defaultGiapSize(kho: KhoThiep, mau: MauThiepId): number {
  if (mau === 'cau-doi') return kho === 'story' ? 360 : 220
  if (mau === 'kinh-lup') return kho === 'story' ? 420 : 280
  if (mau === 'bao-li-xi') return kho === 'story' ? 400 : 260
  return kho === 'story' ? 440 : 300
}

/**
 * Tính layout khối chữ + con giáp theo chiều cao thật của khổ.
 * Đo khối chữ trước; nếu không vừa thì thu con giáp và giảm cỡ chữ
 * (tối thiểu lời chúc 42 px), vẫn không vừa thì giảm số dòng.
 */
export function layoutThiepChu(input: ThiepChuInput): ThiepChuLayout {
  const { w, h } = KICH_THUOC[input.kho]
  const inset = contentInsetFor(input.mau, w, h)
  const textBottomLimit = Math.min(inset.bottom, h - SAFE - LOGO_ZONE_H)
  const titleBottom = inset.top
  const textX = Math.max(SAFE + 24, inset.left)
  const textRight = Math.min(w - SAFE - LOGO_W - 24, inset.right)
  const textW = Math.max(200, textRight - textX)

  let giapSize = defaultGiapSize(input.kho, input.mau)
  let guiTuSize = 48
  let loiSize = input.kho === 'story' ? 56 : 52
  let maxLoiLines = input.mau === 'cau-doi' ? 0 : 5

  const hasLoi = input.mau !== 'cau-doi' && !!input.loiChuc.trim()

  const measureBlock = (gSize: number, lSize: number, maxLines: number) => {
    // Gửi/Từ: chiều cao cố định 2 dòng (không wrap tên)
    const guiH = gSize
    const tuH = gSize
    let loiLines: string[] = []
    let loiH = 0
    if (hasLoi && maxLines > 0) {
      loiLines = wrapLines(input.loiChuc, textW, lSize, input.measure, maxLines)
      loiH = loiLines.length * (lSize + 12)
    }
    const blockH =
      guiH + GUI_TU_GAP + tuH + (hasLoi && loiH > 0 ? GUI_LOI_GAP + loiH : 0)
    return { guiH, tuH, loiLines, loiH, blockH }
  }

  // Chừa chỗ cho tiêu đề + con giáp phía trên
  let giapCy = titleBottom + giapSize / 2 + 40
  for (let attempt = 0; attempt < 80; attempt++) {
    giapCy = titleBottom + giapSize / 2 + (input.kho === 'feed' ? 24 : 40)
    // Không để con giáp quá thấp
    const maxGiapCy = textBottomLimit - GAP_GIAP_TEXT - 80 - giapSize / 2
    if (giapCy > maxGiapCy) giapCy = Math.max(titleBottom + giapSize / 2, maxGiapCy)

    const giapBottom = giapCy + giapSize / 2
    const textTopMin = giapBottom + GAP_GIAP_TEXT
    const available = textBottomLimit - textTopMin

    const m = measureBlock(guiTuSize, loiSize, maxLoiLines)
    if (m.blockH <= available + 0.5 && textTopMin + m.blockH <= textBottomLimit + 0.5) {
      const textBlockTop = textTopMin
      return {
        w,
        h,
        textBottomLimit,
        textTopMin,
        titleBottom,
        giapCy,
        giapSize,
        giapBottom,
        boxX: textX,
        boxW: textW,
        textX,
        textW,
        guiTuSize,
        loiSize,
        maxLoiLines,
        guiY: textBlockTop,
        tuY: textBlockTop + m.guiH + GUI_TU_GAP,
        loiY: textBlockTop + m.guiH + GUI_TU_GAP + m.tuH + GUI_LOI_GAP,
        textBlockTop,
        textBlockBottom: textBlockTop + m.blockH,
        textBlockH: m.blockH,
        loiLines: m.loiLines,
        contentInset: inset,
      }
    }

    // 1) Thu con giáp
    if (giapSize > MIN_GIAP) {
      giapSize = Math.max(MIN_GIAP, giapSize - 20)
      continue
    }
    // 2) Giảm cỡ chữ
    if (loiSize > MIN_LOI || guiTuSize > MIN_GUI) {
      if (loiSize > MIN_LOI) loiSize -= 2
      if (guiTuSize > MIN_GUI) guiTuSize -= 2
      continue
    }
    // 3) Giảm số dòng
    if (maxLoiLines > 2) {
      maxLoiLines -= 1
      continue
    }
    break
  }

  // Fallback: dùng kích thước tối thiểu
  const giapBottom = giapCy + giapSize / 2
  const textTopMin = Math.min(giapBottom + GAP_GIAP_TEXT, textBottomLimit - 80)
  const m = measureBlock(guiTuSize, loiSize, maxLoiLines)
  const textBlockTop = textTopMin
  const textBlockBottom = Math.min(textBlockTop + m.blockH, textBottomLimit)
  return {
    w,
    h,
    textBottomLimit,
    textTopMin,
    titleBottom,
    giapCy,
    giapSize,
    giapBottom,
    boxX: textX,
    boxW: textW,
    textX,
    textW,
    guiTuSize,
    loiSize,
    maxLoiLines,
    guiY: textBlockTop,
    tuY: textBlockTop + m.guiH + GUI_TU_GAP,
    loiY: textBlockTop + m.guiH + GUI_TU_GAP + m.tuH + GUI_LOI_GAP,
    textBlockTop,
    textBlockBottom,
    textBlockH: textBlockBottom - textBlockTop,
    loiLines: m.loiLines,
    contentInset: inset,
  }
}
