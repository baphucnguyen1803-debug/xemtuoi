import { KICH_THUOC, LOGO_W, SAFE, type KhoThiep, type MauThiepId } from './types'

export type MeasureFn = (text: string, fontPx: number, weight: 400 | 700) => number

export const MAX_TEN = 40
export const MAX_LOI = 180
export const MIN_GUI_FONT = 32
/** Cỡ chữ lời chúc nhỏ nhất (px trên canvas 1080 rộng): đủ đọc khi ảnh xem trên điện thoại. */
export const MIN_LOI_FONT: Record<KhoThiep, number> = { story: 36, feed: 32 }
/** Cỡ chữ lời chúc "thoải mái": thu nhỏ con giáp trước khi hạ chữ xuống dưới mức này. */
const LOI_FONT_THOAI_MAI = 44
/** Con giáp thu nhỏ tới mức này trước, rồi mới hạ chữ tới mức nhỏ nhất. */
const GIAP_THOAI_MAI = 300
const MAX_DONG_LOI = 8
export const LOGO_ZONE_H = 140
export const CANH_BAO_LOI_DAI = 'Lời chúc dài quá, bạn rút gọn giúp nhé'
export const CANH_BAO_TEN_DAI = 'Tên dài quá 40 ký tự'
export const NHAC_TEN_DAI = 'Tên hơi dài, bạn viết gọn lại nhé'
export const CANH_BAO_LINK_SAI =
  'Link không hợp lệ. Bạn nhập lại năm sinh và giới tính nhé.'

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
  /** Số dòng nếu wrap đủ (maxLines = 0) ở loiSize cuối */
  loiLinesFull: number
  guiLayout: NameLayout
  tuLayout: NameLayout
  /**
   * true nếu sau khi fit, wrap đủ ở loiSize cuối cần nhiều dòng hơn maxLoiLines cuối.
   * Không cắt âm thầm — UI cảnh báo / chặn xuất.
   */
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
 * maxLines = 0 → trả về đủ dòng; > 0 → cắt sau maxLines.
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
  const name = ten || '…'
  let fontSize = startSize
  while (fontSize > MIN_GUI_FONT) {
    const full = `${prefix}${name}`
    if (measure(full, fontSize, 700) <= textW) {
      return { fontSize, lines: [full], height: fontSize }
    }
    fontSize -= 2
  }
  fontSize = MIN_GUI_FONT
  const full = `${prefix}${name}`
  if (measure(full, fontSize, 700) <= textW) {
    return { fontSize, lines: [full], height: fontSize }
  }
  let line1 = prefix
  let rest = name
  let taken = 0
  for (const ch of name) {
    const t = line1 + ch
    if (measure(t, fontSize, 700) > textW) break
    line1 = t
    taken += 1
    rest = [...name].slice(taken).join('')
  }
  if (line1 === prefix) {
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
  if (mau === 'kinh-lup') {
    // Chừa chỗ tiêu đề dưới dải hoạ tiết, phía trên vòng kính
    return {
      top: Math.round(h * 0.28) + 72,
      bottom: h - SAFE - LOGO_ZONE_H,
      left: SAFE + 24,
      right: w - SAFE - LOGO_W - 24,
    }
  }
  return {
    top: SAFE + 80,
    bottom: h - SAFE - LOGO_ZONE_H,
    left: SAFE + 24,
    right: w - SAFE - LOGO_W - 24,
  }
}

/** Con giáp rộng khoảng 50% bề ngang thiệp (SPEC / review). */
function defaultGiapSize(kho: KhoThiep, mau: MauThiepId): number {
  const { w } = KICH_THUOC[kho]
  const half = Math.round(w * 0.5)
  if (mau === 'cau-doi') return Math.min(half, kho === 'story' ? 400 : 340)
  if (mau === 'kinh-lup') return Math.min(half, kho === 'story' ? 480 : 360)
  if (mau === 'bao-li-xi') return Math.min(half, kho === 'story' ? 480 : 340)
  if (mau === 'giao-thua') return Math.min(half, kho === 'story' ? 480 : 360)
  return half
}

/**
 * Tính layout khối chữ + con giáp theo chiều cao thật của khổ.
 * loiQuaDai tính SAU khi fit: wrap đủ ở loiSize cuối > maxLoiLines cuối.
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
  let maxLoiLines = input.mau === 'cau-doi' ? 0 : MAX_DONG_LOI
  const minLoi = MIN_LOI_FONT[input.kho]

  const hasLoi = input.mau !== 'cau-doi' && !!input.loiChuc.trim()

  const measureNames = (gSize: number) => {
    const guiLayout = layoutTenDong('Gửi: ', input.gui, textW, gSize, input.measure)
    const tuLayout = layoutTenDong('Từ: ', input.tu, textW, gSize, input.measure)
    const nameFont = Math.min(guiLayout.fontSize, tuLayout.fontSize)
    const guiL =
      nameFont < guiLayout.fontSize
        ? layoutTenDong('Gửi: ', input.gui, textW, nameFont, input.measure)
        : guiLayout
    const tuL =
      nameFont < tuLayout.fontSize
        ? layoutTenDong('Từ: ', input.tu, textW, nameFont, input.measure)
        : tuLayout
    return { guiL, tuL, nameFont }
  }

  /** Ước chiều cao khối với số dòng lời = min(full, maxLines) — dùng khi fit. */
  const estimateBlockH = (gSize: number, lSize: number, maxLines: number) => {
    const { guiL, tuL, nameFont } = measureNames(gSize)
    let loiH = 0
    let loiLinesFull = 0
    if (hasLoi && maxLines > 0) {
      const full = wrapLines(input.loiChuc, textW, lSize, input.measure, 0, 400)
      loiLinesFull = full.length
      // Khi còn đủ chỗ cho mọi dòng thì tính đủ (không cắt); chỉ cắt ở bước cuối cùng.
      const shown = maxLines >= MAX_DONG_LOI ? full.length : Math.min(full.length, maxLines)
      loiH = shown * (lSize + 12)
    }
    const blockH =
      guiL.height + GUI_TU_GAP + tuL.height + (hasLoi && loiH > 0 ? GUI_LOI_GAP + loiH : 0)
    return { guiL, tuL, nameFont, blockH, loiLinesFull }
  }

  let giapCy = titleBottom + giapSize / 2 + 40
  let fitted: ReturnType<typeof estimateBlockH> | null = null
  let textTopMin = 0
  let textBlockTop = 0

  for (let attempt = 0; attempt < 80; attempt++) {
    // Giao thừa: đặt thấp hơn để tránh chùm pháo hoa trên nền (đỉnh ≥ 30% H)
    if (input.mau === 'giao-thua') {
      const minTop = h * 0.3
      giapCy = minTop + giapSize / 2
    } else {
      giapCy = titleBottom + giapSize / 2 + (input.kho === 'feed' ? 24 : 40)
    }
    const maxGiapCy = textBottomLimit - GAP_GIAP_TEXT - 80 - giapSize / 2
    if (giapCy > maxGiapCy) giapCy = Math.max(titleBottom + giapSize / 2, maxGiapCy)

    const giapBottom = giapCy + giapSize / 2
    textTopMin = giapBottom + GAP_GIAP_TEXT
    const available = textBottomLimit - textTopMin

    const m = estimateBlockH(guiTuSize, loiSize, maxLoiLines)
    const duDong = maxLoiLines < MAX_DONG_LOI || m.loiLinesFull <= MAX_DONG_LOI
    if (m.blockH <= available + 0.5 && duDong) {
      fitted = m
      textBlockTop = textTopMin
      if (input.kho === 'story') {
        const slack = available - m.blockH
        textBlockTop = textTopMin + Math.max(0, slack / 2)
      }
      break
    }

    // Thứ tự thu nhỏ: chữ về mức thoải mái → con giáp về ~300 → chữ về mức nhỏ nhất
    // → con giáp về mức nhỏ nhất → tên Gửi/Từ.
    if (loiSize > LOI_FONT_THOAI_MAI) {
      loiSize = Math.max(LOI_FONT_THOAI_MAI, loiSize - 2)
      continue
    }
    if (giapSize > GIAP_THOAI_MAI) {
      giapSize = Math.max(GIAP_THOAI_MAI, giapSize - 20)
      continue
    }
    if (loiSize > minLoi) {
      loiSize = Math.max(minLoi, loiSize - 2)
      continue
    }
    if (giapSize > MIN_GIAP) {
      giapSize = Math.max(MIN_GIAP, giapSize - 20)
      continue
    }
    if (guiTuSize > MIN_GUI_FONT) {
      guiTuSize -= 2
      continue
    }
    if (maxLoiLines > 2) {
      maxLoiLines -= 1
      continue
    }
    fitted = m
    textBlockTop = textTopMin
    break
  }

  if (!fitted) {
    fitted = estimateBlockH(guiTuSize, loiSize, maxLoiLines)
    const giapBottom = giapCy + giapSize / 2
    textTopMin = Math.min(giapBottom + GAP_GIAP_TEXT, textBottomLimit - 80)
    textBlockTop = textTopMin
  }

  // --- loiQuaDai SAU khi fit ---
  const fullLoi =
    hasLoi && maxLoiLines > 0
      ? wrapLines(input.loiChuc, textW, loiSize, input.measure, 0, 400)
      : []
  const loiQuaDai = hasLoi && maxLoiLines > 0 && fullLoi.length > maxLoiLines
  // Hiện đủ nếu vừa; nếu quá dài vẫn cắt để preview nhưng cờ = true
  const loiLines = loiQuaDai ? fullLoi.slice(0, maxLoiLines) : fullLoi
  const loiH = loiLines.length > 0 ? loiLines.length * (loiSize + 12) : 0
  const blockH =
    fitted.guiL.height +
    GUI_TU_GAP +
    fitted.tuL.height +
    (loiH > 0 ? GUI_LOI_GAP + loiH : 0)

  // Căn lại story với chiều cao thật
  if (input.kho === 'story') {
    const available = textBottomLimit - textTopMin
    const slack = available - blockH
    textBlockTop = textTopMin + Math.max(0, slack / 2)
  }

  const giapBottom = giapCy + giapSize / 2
  const textBlockBottom = Math.min(textBlockTop + blockH, textBottomLimit)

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
    guiTuSize: fitted.nameFont,
    loiSize,
    maxLoiLines,
    guiY: textBlockTop,
    tuY: textBlockTop + fitted.guiL.height + GUI_TU_GAP,
    loiY: textBlockTop + fitted.guiL.height + GUI_TU_GAP + fitted.tuL.height + GUI_LOI_GAP,
    textBlockTop,
    textBlockBottom,
    textBlockH: textBlockBottom - textBlockTop,
    loiLines,
    loiLinesFull: fullLoi.length,
    guiLayout: fitted.guiL,
    tuLayout: fitted.tuL,
    loiQuaDai,
    contentInset: inset,
  }
}
