import { KICH_THUOC, LOGO_W, SAFE, type KhoThiep, type MauThiepId } from './types'

export type MeasureFn = (text: string, fontPx: number, weight: 400 | 700) => number

export const MAX_TEN = 25
export const MAX_LOI = 120
export const MIN_GUI_FONT = 32
export const MIN_LOI_FONT = 42
export const LOGO_ZONE_H = 140
export const CANH_BAO_LOI_DAI = 'Lời chúc dài quá, bạn rút gọn giúp nhé'

export type ThiepChuInput = {
  kho: KhoThiep
  mau: MauThiepId
  gui: string
  tu: string
  loiChuc: string
  measure: MeasureFn
}

export type NameLayout = {
  fontSize: number
  lines: string[]
  height: number
}

export type ThiepChuLayout = {
  w: number
  h: number
  textBottomLimit: number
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
  guiLayout: NameLayout
  tuLayout: NameLayout
  /** true nếu lời cần nhiều dòng hơn max ở cỡ tối thiểu — không cắt âm thầm */
  loiQuaDai: boolean
  contentInset: { top: number; bottom: number; left: number; right: number }
}

const GUI_TU_GAP = 16
const GUI_LOI_GAP = 24
const MIN_GIAP = 140
const GAP_GIAP_TEXT = 24

/** Cắt một từ dài hơn maxWidth thành nhiều đoạn theo ký tự. */
export function catTuDai(
  word: string,
  maxWidth: number,
  fontPx: number,
  measure: MeasureFn,
  weight: 400 | 700 = 400,
): string[] {
  if (!word) return []
  if (measure(word, fontPx, weight) <= maxWidth) return [word]
  const parts: string[] = []
  let buf = ''
  for (const ch of word) {
    const test = buf + ch
    if (buf && measure(test, fontPx, weight) > maxWidth) {
      parts.push(buf)
      buf = ch
    } else {
      buf = test
    }
  }
  if (buf) parts.push(buf)
  return parts
}

/**
 * Wrap theo từ; từ dài hơn textW thì cắt theo ký tự.
 * Nếu maxLines > 0 thì cắt sau maxLines (dùng khi đã chắc vừa).
 * Trả về đủ dòng nếu maxLines = 0.
 */
export function wrapLines(
  text: string,
  maxWidth: number,
  fontPx: number,
  measure: MeasureFn,
  maxLines = 0,
  weight: 400 | 700 = 400,
): string[] {
  const rawWords = text.trim().split(/\s+/).filter(Boolean)
  const words = rawWords.flatMap((w) => catTuDai(w, maxWidth, fontPx, measure, weight))
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (measure(test, fontPx, weight) > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  if (maxLines > 0) return lines.slice(0, maxLines)
  return lines
}

/** Bố cục một dòng tên (Gửi:/Từ:): giảm cỡ tới 32, rồi xuống 2 dòng. */
export function layoutTenDong(
  prefix: string,
  ten: string,
  textW: number,
  startSize: number,
  measure: MeasureFn,
): NameLayout {
  const name = (ten || '…').slice(0, MAX_TEN)
  let fontSize = startSize
  while (fontSize > MIN_GUI_FONT) {
    const full = `${prefix}${name}`
    if (measure(full, fontSize, 700) <= textW) {
      return { fontSize, lines: [full], height: fontSize }
    }
    fontSize -= 2
  }
  fontSize = MIN_GUI_FONT
  // 2 dòng: dòng 1 = prefix + phần đầu; dòng 2 = phần còn
  const full = `${prefix}${name}`
  if (measure(full, fontSize, 700) <= textW) {
    return { fontSize, lines: [full], height: fontSize }
  }
  // Dòng 1: "Gửi: " + càng nhiều ký tự vừa
  let line1 = prefix
  let rest = name
  for (const ch of name) {
    const t = line1 + ch
    if (measure(t, fontSize, 700) > textW) break
    line1 = t
    rest = name.slice([...line1].length - [...prefix].length)
  }
  if (line1 === prefix) {
    // prefix alone too? unlikely; put first chars of name
    const chunks = catTuDai(name, textW, fontSize, measure, 700)
    const lines = [`${prefix}${chunks[0] ?? ''}`, ...(chunks.slice(1, 2))]
    return { fontSize, lines: lines.slice(0, 2), height: fontSize * 2 + 8 }
  }
  const line2Chunks = catTuDai(rest, textW, fontSize, measure, 700)
  const line2 = line2Chunks[0] ?? ''
  return {
    fontSize,
    lines: line2 ? [line1, line2] : [line1],
    height: line2 ? fontSize * 2 + 8 : fontSize,
  }
}

function contentInsetFor(mau: MauThiepId, w: number, h: number) {
  if (mau === 'bao-li-xi') {
    const boxX = 80
    const boxY = 200
    const pad = 28
    return {
      top: boxY + pad + 56,
      bottom: h - 200 - pad,
      left: boxX + pad,
      right: w - boxX - pad,
    }
  }
  if (mau === 'tem-thu') {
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
  if (mau === 'cau-doi') return kho === 'story' ? 360 : 320 // feed to hơn
  if (mau === 'kinh-lup') return kho === 'story' ? 420 : 280
  if (mau === 'bao-li-xi') return kho === 'story' ? 400 : 260
  return kho === 'story' ? 440 : 300
}

/**
 * Kiểm tra lời chúc có vừa số dòng tối đa ở cỡ chữ tối thiểu không.
 * Dùng để cảnh báo UI — không cắt âm thầm.
 */
export function loiChucCoVua(
  loiChuc: string,
  textW: number,
  measure: MeasureFn,
  maxLines = 5,
  minFont = MIN_LOI_FONT,
): boolean {
  if (!loiChuc.trim()) return true
  const lines = wrapLines(loiChuc, textW, minFont, measure, 0, 400)
  return lines.length <= maxLines
}

/** textW ước lượng theo khổ (không cần canvas) — dùng cho cảnh báo M4. */
export function uocLuongTextW(kho: KhoThiep, mau: MauThiepId): number {
  const { w, h } = KICH_THUOC[kho]
  const inset = contentInsetFor(mau, w, h)
  const textX = Math.max(SAFE + 24, inset.left)
  const textRight = Math.min(w - SAFE - LOGO_W - 24, inset.right)
  return Math.max(200, textRight - textX)
}

/**
 * Tính layout khối chữ + con giáp theo chiều cao thật của khổ.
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
  const loiQuaDai = hasLoi
    ? !loiChucCoVua(input.loiChuc, textW, input.measure, 5, MIN_LOI_FONT)
    : false

  const measureBlock = (gSize: number, lSize: number, maxLines: number) => {
    const guiLayout = layoutTenDong('Gửi: ', input.gui, textW, gSize, input.measure)
    const tuLayout = layoutTenDong('Từ: ', input.tu, textW, gSize, input.measure)
    // Dùng font nhỏ hơn giữa hai tên
    const nameFont = Math.min(guiLayout.fontSize, tuLayout.fontSize)
    const guiL =
      nameFont < guiLayout.fontSize
        ? layoutTenDong('Gửi: ', input.gui, textW, nameFont, input.measure)
        : guiLayout
    const tuL =
      nameFont < tuLayout.fontSize
        ? layoutTenDong('Từ: ', input.tu, textW, nameFont, input.measure)
        : tuLayout

    let loiLines: string[] = []
    let loiH = 0
    if (hasLoi && maxLines > 0 && !loiQuaDai) {
      loiLines = wrapLines(input.loiChuc, textW, lSize, input.measure, maxLines, 400)
      loiH = loiLines.length * (lSize + 12)
    } else if (hasLoi && maxLines > 0 && loiQuaDai) {
      // Vẫn layout để preview, nhưng cờ loiQuaDai = true → UI chặn xuất
      loiLines = wrapLines(input.loiChuc, textW, lSize, input.measure, maxLines, 400)
      loiH = loiLines.length * (lSize + 12)
    }
    const blockH =
      guiL.height + GUI_TU_GAP + tuL.height + (hasLoi && loiH > 0 ? GUI_LOI_GAP + loiH : 0)
    return { guiL, tuL, loiLines, loiH, blockH, nameFont }
  }

  let giapCy = titleBottom + giapSize / 2 + 40
  for (let attempt = 0; attempt < 80; attempt++) {
    giapCy = titleBottom + giapSize / 2 + (input.kho === 'feed' ? 24 : 40)
    const maxGiapCy = textBottomLimit - GAP_GIAP_TEXT - 80 - giapSize / 2
    if (giapCy > maxGiapCy) giapCy = Math.max(titleBottom + giapSize / 2, maxGiapCy)

    const giapBottom = giapCy + giapSize / 2
    const textTopMin = giapBottom + GAP_GIAP_TEXT
    const available = textBottomLimit - textTopMin

    const m = measureBlock(guiTuSize, loiSize, maxLoiLines)
    if (m.blockH <= available + 0.5) {
      // Story: căn khối chữ vào giữa khoảng trống
      let textBlockTop = textTopMin
      if (input.kho === 'story') {
        const slack = available - m.blockH
        textBlockTop = textTopMin + Math.max(0, slack / 2)
      }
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
        guiTuSize: m.nameFont,
        loiSize,
        maxLoiLines,
        guiY: textBlockTop,
        tuY: textBlockTop + m.guiL.height + GUI_TU_GAP,
        loiY: textBlockTop + m.guiL.height + GUI_TU_GAP + m.tuL.height + GUI_LOI_GAP,
        textBlockTop,
        textBlockBottom: textBlockTop + m.blockH,
        textBlockH: m.blockH,
        loiLines: m.loiLines,
        guiLayout: m.guiL,
        tuLayout: m.tuL,
        loiQuaDai,
        contentInset: inset,
      }
    }

    if (giapSize > MIN_GIAP) {
      giapSize = Math.max(MIN_GIAP, giapSize - 20)
      continue
    }
    if (loiSize > MIN_LOI_FONT || guiTuSize > MIN_GUI_FONT) {
      if (loiSize > MIN_LOI_FONT) loiSize -= 2
      if (guiTuSize > MIN_GUI_FONT) guiTuSize -= 2
      continue
    }
    if (maxLoiLines > 2) {
      maxLoiLines -= 1
      continue
    }
    break
  }

  const giapBottom = giapCy + giapSize / 2
  const textTopMin = Math.min(giapBottom + GAP_GIAP_TEXT, textBottomLimit - 80)
  const m = measureBlock(guiTuSize, loiSize, maxLoiLines)
  let textBlockTop = textTopMin
  if (input.kho === 'story') {
    const available = textBottomLimit - textTopMin
    const slack = available - m.blockH
    textBlockTop = textTopMin + Math.max(0, slack / 2)
  }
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
    guiTuSize: m.nameFont,
    loiSize,
    maxLoiLines,
    guiY: textBlockTop,
    tuY: textBlockTop + m.guiL.height + GUI_TU_GAP,
    loiY: textBlockTop + m.guiL.height + GUI_TU_GAP + m.tuL.height + GUI_LOI_GAP,
    textBlockTop,
    textBlockBottom,
    textBlockH: textBlockBottom - textBlockTop,
    loiLines: m.loiLines,
    guiLayout: m.guiL,
    tuLayout: m.tuL,
    loiQuaDai,
    contentInset: inset,
  }
}
