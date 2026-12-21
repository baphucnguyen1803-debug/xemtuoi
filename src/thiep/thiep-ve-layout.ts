import { tenMienTrenThiep } from '../lib/duong-dan'
import { KICH_THUOC, type KhoThiep, type MauThiepId } from './types'
import { NEN_MOI, laNenMoi } from './mau-nen-moi'

export type Rect = { id: string; x: number; y: number; w: number; h: number }

export type FontKind = 'bvp' | 'playfair' | 'dancing'

export type MeasureVe = (text: string, fontPx: number, kind: FontKind, spacing?: number) => number

export type ThiepVeInput = {
  mau: MauThiepId
  kho: KhoThiep
  gui: string
  tu: string
  loiChuc: string
  ve1?: string
  ve2?: string
}

export type KhoiVe = {
  id: string
  text?: string
  lines?: string[]
  x: number
  y: number
  w: number
  h: number
  size: number
  align: 'left' | 'center' | 'right'
}

export type ThiepVeLayout = {
  w: number
  h: number
  safe: Rect
  rects: Rect[]
  eyebrow: KhoiVe
  title: KhoiVe
  hero: Rect
  giap: number
  to: KhoiVe
  wish: KhoiVe
  from: KhoiVe | null
  banners: Array<Rect & { words: string[]; font: number }>
  footer: Rect
  frame: Rect | null
  dauBuuDien: { x: number; y: number; scale: number } | null
}

export const TOP_SAFE_STORY: Record<MauThiepId, number> = {
  'bao-li-xi': 185,
  'cau-doi': 330,
  'giao-thua': 478,
  'kinh-lup': 322,
  'tem-thu': 230,
  'troi-xanh-mai-vang': 330,
  'son-mai': NEN_MOI['son-mai'].topSafe,
  'dong-ho': NEN_MOI['dong-ho'].topSafe,
  'hoi-an': NEN_MOI['hoi-an'].topSafe,
  'gom-lam': NEN_MOI['gom-lam'].topSafe,
  'lua-theu': NEN_MOI['lua-theu'].topSafe,
  'mai-nam-bo': NEN_MOI['mai-nam-bo'].topSafe,
}

const GIAP_STORY: Record<MauThiepId, number> = {
  'bao-li-xi': 600,
  'cau-doi': 500,
  'giao-thua': 450,
  'kinh-lup': 520,
  'tem-thu': 500,
  'troi-xanh-mai-vang': 560,
  'son-mai': 560,
  'dong-ho': 560,
  'hoi-an': 560,
  'gom-lam': 560,
  'lua-theu': 560,
  'mai-nam-bo': 560,
}

const TITLE_STORY: Record<MauThiepId, number> = {
  'bao-li-xi': 140,
  'cau-doi': 108,
  'giao-thua': 112,
  'kinh-lup': 120,
  'tem-thu': 128,
  'troi-xanh-mai-vang': 124,
  'son-mai': 124,
  'dong-ho': 124,
  'hoi-an': 124,
  'gom-lam': 124,
  'lua-theu': 124,
  'mai-nam-bo': 124,
}

const BAO_KHUNG = { left: 82, right: 940, top: 104, bottom: 1425, imgW: 1024, imgH: 1536 }
const FOOT_H = 76
const GIAP_MIN_STORY = 380
const GIAP_MIN_FEED = 260
/** Tem thư khổ feed: con tem ~44% bề ngang, con giáp to theo. */
const TEM_FEED_RONG = 0.44
const GIAP_TEM_FEED = 383
const TITLE_MIN = 100
/** Cỡ chữ lời chúc nhỏ nhất (px trên canvas 1080 rộng): story 36, feed 32. */
const WISH_MIN_STORY = 36
const WISH_MIN_FEED = 32

function nfc(s: string | undefined): string {
  return (s ?? '').normalize('NFC')
}

/** Đo gần, hơi rộng hơn chữ thật để layout không lạc quan hơn canvas. */
export function measureGan(text: string, fontPx: number, kind: FontKind, spacing = 0): number {
  const heSo = kind === 'dancing' ? 0.78 : kind === 'playfair' ? 0.64 : 0.58
  let w = 0
  const chars = [...text]
  for (const ch of chars) {
    const code = ch.codePointAt(0) ?? 0
    if (ch === ' ') w += fontPx * 0.33
    else if (code > 127) w += fontPx * (heSo + 0.08)
    else if (ch === 'W' || ch === 'M' || ch === 'm') w += fontPx * (heSo + 0.18)
    else w += fontPx * heSo
  }
  if (chars.length > 1) w += spacing * (chars.length - 1)
  return w
}

function wrap(text: string, maxW: number, fontPx: number, kind: FontKind, measure: MeasureVe): string[] {
  const words = nfc(text).trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  const lines: string[] = []
  let cur = words[0]
  for (let i = 1; i < words.length; i++) {
    const thu = `${cur} ${words[i]}`
    if (measure(thu, fontPx, kind) <= maxW) cur = thu
    else {
      lines.push(cur)
      cur = words[i]
    }
  }
  lines.push(cur)
  return lines
}

function fit(text: string, size: number, min: number, maxW: number, kind: FontKind, measure: MeasureVe): number {
  let s = size
  while (s > min && measure(text, s, kind) > maxW) s -= 2
  return s
}

function catDongDai(line: string, maxW: number, fontPx: number, kind: FontKind, measure: MeasureVe): string[] {
  if (measure(line, fontPx, kind) <= maxW) return [line]
  const parts: string[] = []
  let cur = ''
  for (const ch of [...line]) {
    const thu = cur + ch
    if (cur && measure(thu, fontPx, kind) > maxW) {
      parts.push(cur)
      cur = ch
    } else {
      cur = thu
    }
  }
  if (cur) parts.push(cur)
  return parts
}

/** Co tới min; nếu vẫn tràn thì xuống dòng. `giuMin` thì không co dưới min, từ dài bị cắt dòng. */
function fitVaWrap(
  text: string,
  size: number,
  min: number,
  maxW: number,
  kind: FontKind,
  measure: MeasureVe,
  giuMin = false,
): { size: number; lines: string[] } {
  let s = fit(text, size, min, maxW, kind, measure)
  let lines = [text]
  if (measure(text, s, kind) <= maxW) return { size: s, lines }
  lines = wrap(text, maxW, s, kind, measure)
  const day = giuMin ? min : 16
  while (lines.some((line) => measure(line, s, kind) > maxW) && s > day) {
    s -= 2
    lines = wrap(text, maxW, s, kind, measure)
  }
  if (giuMin && lines.some((line) => measure(line, s, kind) > maxW)) {
    lines = lines.flatMap((line) => catDongDai(line, maxW, s, kind, measure))
  }
  return { size: s, lines }
}

export function khungBaoLiXi(kho: KhoThiep, w: number, h: number): Rect {
  const { left, right, top, bottom, imgW, imgH } = BAO_KHUNG
  if (kho === 'feed') {
    return {
      id: 'khung',
      x: (left / imgW) * w,
      y: (top / imgH) * h,
      w: ((right - left) / imgW) * w,
      h: ((bottom - top) / imgH) * h,
    }
  }
  const scale = Math.max(w / imgW, h / imgH)
  const dx = (w - imgW * scale) / 2
  const dy = (h - imgH * scale) / 2
  return {
    id: 'khung',
    x: dx + left * scale,
    y: dy + top * scale,
    w: (right - left) * scale,
    h: (bottom - top) * scale,
  }
}

function heroH(mau: MauThiepId, giap: number): number {
  const k = giap / GIAP_STORY[mau]
  if (mau === 'bao-li-xi') return Math.round(600 * k)
  if (mau === 'cau-doi') return Math.round(500 * k)
  if (mau === 'giao-thua') return Math.round(440 * k)
  if (mau === 'kinh-lup') return Math.round(610 * k)
  if (mau === 'tem-thu') return Math.round(700 * (giap / 500))
  return Math.round(580 * k)
}

function titleLines(mau: MauThiepId, kho: KhoThiep): string[] {
  const story =
    mau === 'kinh-lup'
      ? ['Năm Mới', 'Phát Lộc']
      : mau === 'tem-thu'
        ? ['Thư Chúc', 'Năm Mới']
        : ['Chúc Mừng', 'Năm Mới']
  // Feed: kính lúp giữ 2 dòng để không đè trang trí; tem giữ 2 dòng để tiêu đề không bị co quá nhỏ.
  if (kho === 'feed' && mau !== 'kinh-lup' && mau !== 'tem-thu') return [story.join(' ')]
  return story
}

function eyebrowText(mau: MauThiepId): string {
  if (mau === 'giao-thua') return 'GIAO THỪA · ĐINH MÙI 2027'
  if (mau === 'kinh-lup') return 'SOI VẬN MAY · XUÂN 2027'
  if (mau === 'tem-thu') return 'BƯU THIẾP TẾT · 2027'
  return 'XUÂN ĐINH MÙI · 2027'
}

export function topSafeVe(mau: MauThiepId, kho: KhoThiep, h: number): number {
  const story = TOP_SAFE_STORY[mau]
  if (kho === 'story') return story
  // Mẫu nền mới: ảnh nền khổ Vuông giữ nguyên phần trang trí phía trên, không thu nhỏ theo tỉ lệ.
  if (laNenMoi(mau)) return story
  if (mau === 'kinh-lup') return 300
  return Math.round((story * h) / 1920)
}

function rect(id: string, x: number, y: number, w: number, h: number): Rect {
  return { id, x, y, w, h }
}

function khoi(
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  size: number,
  align: KhoiVe['align'],
  extra?: { text?: string; lines?: string[] },
): KhoiVe {
  return { id, x, y, w, h, size, align, ...extra }
}

/** Layout thuần, không cần canvas. veThiep vẽ theo kết quả này. */
export function layoutThiepVe(input: ThiepVeInput, measure: MeasureVe = measureGan): ThiepVeLayout {
  const { w, h } = KICH_THUOC[input.kho]
  const feed = input.kho === 'feed'
  const mau = input.mau
  const gui = nfc(input.gui)
  const tu = nfc(input.tu)
  const loi = nfc(input.loiChuc)
  const ve1 = nfc(input.ve1 || 'An Khang Thịnh Vượng')
  const ve2 = nfc(input.ve2 || 'Vạn Sự Như Ý')

  const frame = mau === 'bao-li-xi' ? khungBaoLiXi(input.kho, w, h) : null
  const inset = mau === 'bao-li-xi' ? 40 : 48
  const safeX = frame ? frame.x + inset : inset
  const safeR = frame ? frame.x + frame.w - inset : w - inset
  const safeW = safeR - safeX

  const lienW = feed ? 118 : 150
  const lienX = feed ? 28 : 40
  const banners: ThiepVeLayout['banners'] = []
  let contentMax = safeW
  if (mau === 'cau-doi') {
    const gapTrai = lienX + lienW
    const gapPhai = w - lienX - lienW
    // Tên và chữ ký: khoảng giữa 2 liễn, trừ 24px mỗi bên.
    contentMax = gapPhai - gapTrai - 48
  }

  const footerDomain = nfc(`Làm thiệp tại ${tenMienTrenThiep()}`)
  const footerTextW = measure(footerDomain, 26, 'bvp')
  const logoBoxW = Math.round((52 * 1011) / 365) + 40
  const footerW = footerTextW + 20 + logoBoxW
  let footerBottomGap = mau === 'tem-thu' ? (feed ? 56 : 96) : 54
  if (frame) {
    const frameBottom = frame.y + frame.h
    // Chân thiệp nằm trong khung, cách viền ít nhất 16px (feed) hoặc 40px nếu tính là chữ.
    const minBottom = h - (frameBottom - (feed ? 16 : 40))
    footerBottomGap = Math.max(footerBottomGap, minBottom)
  }
  const footerY = h - footerBottomGap - FOOT_H
  const footer = rect('chan', (w - footerW) / 2, footerY, footerW, FOOT_H)

  const yMin = Math.max(topSafeVe(mau, input.kho, h), frame ? frame.y + 40 : 0)
  const yMax = footer.y - 16

  let titleSize = feed && mau !== 'kinh-lup' ? Math.max(TITLE_MIN, Math.round(TITLE_STORY[mau] * 0.82)) : TITLE_STORY[mau]
  if (feed && mau === 'kinh-lup') titleSize = 78
  let wishSize = mau === 'bao-li-xi' ? 44 : mau === 'tem-thu' ? 40 : 42
  if (mau === 'cau-doi') wishSize = 42
  const WISH_MIN = WISH_MIN_STORY
  if (feed) wishSize = Math.max(WISH_MIN, Math.round(wishSize * 0.92))
  const temFeed = mau === 'tem-thu' && feed
  let giap = temFeed ? GIAP_TEM_FEED : feed ? 360 : GIAP_STORY[mau]
  const giapMin = mau === 'cau-doi' && feed ? 200 : feed ? GIAP_MIN_FEED : GIAP_MIN_STORY
  const giapMax = temFeed ? GIAP_TEM_FEED : feed ? 360 : GIAP_STORY[mau]
  const wishMaxSize = feed ? wishSize : mau === 'bao-li-xi' || mau === 'cau-doi' ? 44 : 42
  let nameCat = 0
  const giuChu = temFeed || mau === 'cau-doi'
  const nameMin = giuChu ? 56 : 32
  const titleSan = giuChu ? 72 : 48
  let temKhe = 0
  const kheTem = (g: number) => Math.max(8, g - temKhe)

  const lines = titleLines(mau, input.kho)
  const eyebrowSize = feed ? 26 : mau === 'cau-doi' ? 28 : mau === 'tem-thu' ? 30 : 32
  const toStart = mau === 'bao-li-xi' ? (feed ? 84 : 112) : feed ? 78 : mau === 'cau-doi' ? 100 : 104
  const fromStart = mau === 'cau-doi' ? (feed ? 56 : 70) : feed ? 54 : 70
  const toMin = mau === 'cau-doi' ? 56 : 48

  const wishWidth = mau === 'tem-thu' ? w - (feed ? 180 : 220) : Math.min(mau === 'cau-doi' ? contentMax : 840, safeW)

  const tinh = () => {
    const titleMax = mau === 'cau-doi' ? contentMax : mau === 'tem-thu' ? 500 : mau === 'kinh-lup' && feed ? 640 : safeW
    const longest = lines.reduce((a, b) => (measure(a, titleSize, 'playfair') >= measure(b, titleSize, 'playfair') ? a : b))
    const titleMin = giuChu ? 72 : feed && mau === 'kinh-lup' ? 56 : 48
    titleSize = fit(longest, titleSize, titleMin, titleMax, 'playfair', measure)
    const toText = mau === 'tem-thu' ? `Gửi ${gui},` : `Gửi ${gui}`.trim()
    const toMax = mau === 'tem-thu' ? wishWidth : contentMax
    const toFit = fitVaWrap(
      toText,
      Math.max(nameMin, toStart - nameCat),
      giuChu ? 56 : Math.min(toMin, nameMin),
      toMax,
      'dancing',
      measure,
      giuChu,
    )
    const toSize = toFit.size
    const toLines = toFit.lines
    const fromText = tu ? `— ${tu}` : ''
    const fromMin = mau === 'cau-doi' ? 56 : 40
    const fromFit = fromText
      ? fitVaWrap(
          fromText,
          Math.max(nameMin, fromStart - nameCat),
          giuChu ? 56 : Math.min(fromMin, nameMin),
          toMax,
          'dancing',
          measure,
          giuChu,
        )
      : { size: 0, lines: [] as string[] }
    const fromSize = fromFit.size
    const fromLines = fromFit.lines
    const wishLines = wrap(loi, wishWidth, wishSize, 'bvp', measure)
    const titleH = lines.length * titleSize * 1.02
    const hHero = heroH(mau, giap)
    const wishH = wishLines.length * wishSize * (mau === 'tem-thu' ? 1.55 : 1.5)
    const gaps = feed ? [12, 10, 16, 8, 12] : [20, 16, 28, 12, 20]
    let total =
      eyebrowSize + gaps[0] + titleH + gaps[1] + hHero + gaps[2] + toLines.length * toSize * 1.15 + gaps[3] + wishH + gaps[4] + fromLines.length * fromSize * 1.15
    if (mau === 'tem-thu') {
      total =
        eyebrowSize +
        kheTem(18) +
        titleH +
        kheTem(20) +
        hHero +
        kheTem(24) +
        toLines.length * toSize * 1.15 +
        kheTem(16) +
        wishH +
        kheTem(16) +
        fromLines.length * fromSize * 1.15
    }
    return { titleH, hHero, wishLines, wishH, toText, toSize, toLines, fromText, fromSize, fromLines, gaps, total, titleMax }
  }

  let m = tinh()
  const tran = () => m.total > yMax - yMin
  const thuNhoChu = () => {
    while (tran() && titleSize > titleSan) {
      titleSize = Math.max(titleSan, titleSize - 4)
      m = tinh()
    }
    while (tran() && wishSize > WISH_MIN) {
      wishSize = Math.max(WISH_MIN, wishSize - 2)
      m = tinh()
    }
    while (tran() && (toStart - nameCat > nameMin || fromStart - nameCat > nameMin)) {
      nameCat += 2
      m = tinh()
    }
  }
  // Tem thư feed giữ con tem to; thu chữ và khe trước rồi mới thu tem.
  if (temFeed) thuNhoChu()
  while (temFeed && tran() && temKhe < 10) {
    temKhe += 2
    m = tinh()
  }
  while (tran() && giap > giapMin) {
    giap = Math.max(giapMin, giap - 16)
    m = tinh()
  }
  if (!temFeed) thuNhoChu()
  else {
    while (tran() && titleSize > titleSan) {
      titleSize = Math.max(titleSan, titleSize - 4)
      m = tinh()
    }
  }
  // Lời chúc rất dài ở khổ feed: hạ thêm tới mức sàn (32px) sau khi mọi cách khác đã hết.
  while (tran() && feed && wishSize > WISH_MIN_FEED) {
    wishSize = Math.max(WISH_MIN_FEED, wishSize - 2)
    m = tinh()
  }
  // Còn chỗ thì phóng lại con giáp và lời chúc về cỡ thiết kế.
  while (!tran() && giap < giapMax) {
    const next = Math.min(giapMax, giap + 16)
    const prev = giap
    giap = next
    m = tinh()
    if (tran()) {
      giap = prev
      m = tinh()
      break
    }
  }
  while (!tran() && wishSize < wishMaxSize) {
    wishSize += 2
    m = tinh()
    if (tran()) {
      wishSize -= 2
      m = tinh()
      break
    }
  }

  const spare = Math.max(0, yMax - yMin - m.total)
  const them = spare / 6
  m.gaps = m.gaps.map((g) => g + them)
  let y = yMin

  const align: KhoiVe['align'] = mau === 'tem-thu' ? 'left' : 'center'
  const textX = mau === 'tem-thu' ? (feed ? 90 : 110) : mau === 'cau-doi' ? (w - contentMax) / 2 : safeX
  const textW = mau === 'tem-thu' ? wishWidth : mau === 'cau-doi' ? contentMax : safeW

  const eyebrow = khoi('eyebrow', textX, y, textW, eyebrowSize, eyebrowSize, align, { text: eyebrowText(mau) })
  y += eyebrowSize + (mau === 'tem-thu' ? kheTem(18) : m.gaps[0])

  const title = khoi('title', textX, y, textW, m.titleH, titleSize, align, { lines })
  y += m.titleH + (mau === 'tem-thu' ? kheTem(20) : m.gaps[1])

  const heroW =
    mau === 'cau-doi'
      ? Math.min(contentMax + 24, Math.round(520 * (giap / GIAP_STORY[mau])))
      : mau === 'kinh-lup'
        ? Math.round(760 * (giap / GIAP_STORY[mau]))
        : temFeed
          ? Math.round(w * TEM_FEED_RONG * (giap / GIAP_TEM_FEED))
          : Math.min(w - 80, Math.max(giap + 40, Math.round(620 * (giap / GIAP_STORY[mau]))))
  const hero = rect('hero', (w - heroW) / 2, y, heroW, m.hHero)
  y += m.hHero + (mau === 'tem-thu' ? kheTem(24) : m.gaps[2])

  if (mau === 'cau-doi') {
    const font = feed ? 34 : 44
    const words1 = ve1.trim().split(/\s+/).filter(Boolean)
    const words2 = ve2.trim().split(/\s+/).filter(Boolean)
    const n = Math.max(words1.length, words2.length, 1)
    const lienH = 36 + n * (font + 16)
    const lienY = title.y + title.h + 12
    banners.push({ id: 'lien-1', x: lienX, y: lienY, w: lienW, h: lienH, words: words1, font })
    banners.push({ id: 'lien-2', x: w - lienX - lienW, y: lienY, w: lienW, h: lienH, words: words2, font })
  }

  const to = khoi('gui', textX, y, textW, m.toLines.length * m.toSize * 1.15, m.toSize, align, { text: m.toText, lines: m.toLines })
  y += to.h + (mau === 'tem-thu' ? kheTem(16) : m.gaps[3])

  const wish = khoi('loi', textX, y, textW, m.wishH, wishSize, align, { lines: m.wishLines })
  y += wish.h + (mau === 'tem-thu' ? kheTem(16) : m.gaps[4])

  const from = m.fromText
    ? khoi('ky', textX, y, textW, m.fromLines.length * m.fromSize * 1.15, m.fromSize, mau === 'tem-thu' ? 'right' : 'center', { text: m.fromText, lines: m.fromLines })
    : null

  const rects: Rect[] = [
    rect('eyebrow', eyebrow.x, eyebrow.y, eyebrow.w, eyebrow.h),
    rect('title', title.x, title.y, title.w, title.h),
    hero,
    rect('gui', to.x, to.y, Math.min(to.w, measure(m.toText, m.toSize, 'dancing')), to.h),
    rect('loi', wish.x, wish.y, wish.w, wish.h),
    footer,
  ]
  // Khối chữ căn giữa: hộp va chạm lấy bề ngang chữ thật, không lấy cả cột.
  const guiW = Math.max(...m.toLines.map((line) => measure(line, m.toSize, 'dancing')))
  rects[3] = rect('gui', align === 'center' ? (w - guiW) / 2 : to.x, to.y, guiW, to.h)
  if (m.wishLines.length) {
    const loiW = Math.max(...m.wishLines.map((line) => measure(line, wishSize, 'bvp')))
    rects[4] = rect('loi', align === 'center' ? (w - loiW) / 2 : wish.x, wish.y, Math.min(wish.w, loiW), wish.h)
  }
  const titleW = Math.max(...lines.map((line) => measure(line, titleSize, 'playfair')))
  rects[1] = rect('title', align === 'center' ? (w - titleW) / 2 : title.x, title.y, titleW, title.h)
  const eyeW = measure(eyebrow.text ?? '', eyebrowSize, 'bvp', eyebrowSize * 0.3)
  rects[0] = rect('eyebrow', align === 'center' ? (w - eyeW) / 2 : eyebrow.x, eyebrow.y, eyeW, eyebrow.h)
  if (from) {
    const fromW = Math.max(...m.fromLines.map((line) => measure(line, m.fromSize, 'dancing')))
    rects.push(rect('ky', mau === 'tem-thu' ? textX + textW - fromW : (w - fromW) / 2, from.y, fromW, from.h))
  }
  for (const b of banners) rects.push(rect(b.id, b.x, b.y, b.w, b.h))
  if (frame) rects.push(frame)

  // Trang trí nền cần tránh: kính lúp feed có đồng xu / sao hai bên tiêu đề.
  if (mau === 'kinh-lup' && feed) {
    rects.push(rect('trang-tri-trai', 0, 250, 150, 220))
    rects.push(rect('trang-tri-phai', 930, 250, 150, 220))
  }
  let dauBuuDien: ThiepVeLayout['dauBuuDien'] = null
  if (mau === 'tem-thu') {
    const markScale = feed ? 0.72 : 1
    const markW = 280 * markScale
    const markX = feed ? Math.round(hero.x + hero.w - markW * 0.72) : 720
    dauBuuDien = { x: markX, y: hero.y + 8, scale: markScale }
    rects.push(rect('dau-buu-dien', markX, hero.y + 8, markW, 160 * markScale))
  }

  // Vùng an toàn của cả thiệp: chân thiệp được phép nằm dưới khối chữ.
  const safeDay = frame ? frame.y + frame.h - (feed ? 16 : 40) : h - 24
  const safeTren = frame ? frame.y + (feed ? 16 : 24) : 24
  const safeTrai = frame ? frame.x + (feed ? 16 : 24) : 24
  const safePhai = frame ? frame.x + frame.w - (feed ? 16 : 24) : w - 24

  const safe = rect('safe', safeTrai, safeTren, safePhai - safeTrai, safeDay - safeTren)

  return { w, h, safe, rects, eyebrow, title, hero, giap, to, wish, from, banners, footer, frame, dauBuuDien }
}

export function giaoNhau(a: Rect, b: Rect, pad = 0): boolean {
  return a.x < b.x + b.w - pad && a.x + a.w > b.x + pad && a.y < b.y + b.h - pad && a.y + a.h > b.y + pad
}

export function trongSafe(r: Rect, safe: Rect): boolean {
  return r.x >= safe.x - 0.5 && r.y >= safe.y - 0.5 && r.x + r.w <= safe.x + safe.w + 0.5 && r.y + r.h <= safe.y + safe.h + 0.5
}
