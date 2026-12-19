import { HAPPY } from '../brand/happy'
import { poseThiep, urlConGiapAnh, urlNenThiep } from '../lib/con-giap-anh'
import { LIEN_KET } from '../config/lien-ket'
import { layoutCauDoi, tachChu } from './cau-doi-layout'
import { layoutThiepChu } from './thiep-chu-layout'
import { KICH_THUOC, LOGO_W, SAFE, type MauThiepId, type ThiepInput } from './types'

const FONT = '"Be Vietnam Pro", system-ui, sans-serif'

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Không tải được ảnh: ${src}`))
    img.src = src
  })
}

/** Nguồn 1024×1536 — vòng đỏ tem-thu (đo từ nền). */
const TEM_STAMP_SRC = { cx: 881.5, cy: 142.6, r: 74.5, imgW: 1024, imgH: 1536 }
/** Khung vàng bao-li-xi trên nền 1024×1536. */
const BAO_KHUNG_SRC = { left: 82, right: 940, top: 104, bottom: 1425, imgW: 1024, imgH: 1536 }

type CoverMap = { scale: number; dx: number; dy: number }

function coverMap(imgW: number, imgH: number, w: number, h: number, alignRight = false): CoverMap {
  const scale = Math.max(w / imgW, h / imgH)
  const dw = imgW * scale
  const dh = imgH * scale
  const dy = (h - dh) / 2
  const dx = alignRight ? w - dw : (w - dw) / 2
  return { scale, dx, dy }
}

/** Cover: cắt giữa (hoặc căn phải), phủ kín canvas. */
function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  alignRight = false,
) {
  const { scale, dx, dy } = coverMap(img.naturalWidth, img.naturalHeight, w, h, alignRight)
  ctx.drawImage(img, dx, dy, img.naturalWidth * scale, img.naturalHeight * scale)
}

/**
 * Feed tem-thu / bao-li-xi: stretch vừa 1080×1350 (chấp nhận méo nhẹ)
 * để không mất viền khung trên/dưới.
 */
function drawStretch(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
) {
  ctx.drawImage(img, 0, 0, w, h)
}

function veNenMau(
  ctx: CanvasRenderingContext2D,
  mau: MauThiepId,
  kho: ThiepInput['kho'],
  img: HTMLImageElement,
  w: number,
  h: number,
) {
  const stretchFeed = kho === 'feed' && (mau === 'tem-thu' || mau === 'bao-li-xi')
  if (stretchFeed) drawStretch(ctx, img, w, h)
  else if (mau === 'tem-thu' && kho === 'story') {
    // Căn phải để viền tem không bị cắt; vòng đỏ nền sẽ được che rồi tự vẽ lại.
    drawCover(ctx, img, w, h, true)
  } else drawCover(ctx, img, w, h)
}

/** Lề phải tối thiểu của vòng tem khổ story. */
export const TEM_LE_PHAI_STORY = 80

/** Màu giấy nền tem-thu (đo từ ảnh nền). */
export const TEM_MAU_GIAY = '#FBEDDB'

export const TEM_CHU_DONG = ['Xuân Đinh Mùi', '2027'] as const

/** Vòng đỏ có sẵn trên ảnh nền, sau cover / stretch. */
export function temStampNenTrenCanvas(
  kho: ThiepInput['kho'],
  w: number,
  h: number,
): { cx: number; cy: number; r: number } {
  const { cx, cy, r, imgW, imgH } = TEM_STAMP_SRC
  if (kho === 'feed') {
    return { cx: (cx / imgW) * w, cy: (cy / imgH) * h, r: (r / imgW) * w }
  }
  const map = coverMap(imgW, imgH, w, h, true)
  return {
    cx: map.dx + cx * map.scale,
    cy: map.dy + cy * map.scale,
    r: r * map.scale,
  }
}

/** Tâm / bán kính vòng tem trên canvas. Story: tự vẽ vòng, cách mép phải ≥ 80 px. */
export function temStampTrenCanvas(
  kho: ThiepInput['kho'],
  w: number,
  h: number,
): { cx: number; cy: number; r: number } {
  if (kho === 'story') {
    const r = 88
    const strokeNua = 3 // lineWidth 5, nửa nét nằm ngoài bán kính
    return {
      cx: w - TEM_LE_PHAI_STORY - r - strokeNua,
      cy: SAFE + r + strokeNua,
      r,
    }
  }
  return temStampNenTrenCanvas(kho, w, h)
}

/**
 * Cỡ chữ dấu bưu điện 2 dòng, đo để cả hai dòng nằm trong dây cung của vòng.
 * Ưu tiên ≥ 28 px; nếu vòng hẹp thì giảm tiếp cho vừa.
 */
export function temChuNamTrongVong(
  r: number,
  measure: (text: string, fontPx: number) => number,
): { font: number; lines: readonly string[]; lineGap: number } {
  const lines = TEM_CHU_DONG
  const strokePad = 8
  for (let font = 34; font >= 14; font -= 1) {
    const lineGap = font + 4
    const d = lineGap / 2 + font * 0.55
    const inner = Math.max(0, r - strokePad)
    const chord = d >= inner ? 0 : 2 * Math.sqrt(inner * inner - d * d)
    if (lines.every((line) => measure(line, font) <= chord)) {
      return { font, lines, lineGap }
    }
  }
  return { font: 14, lines, lineGap: 18 }
}

/** Tiêu đề kính lúp: dưới hoạ tiết, phía trên vòng. */
export function kinhLupTitleBox(
  kho: ThiepInput['kho'],
  w: number,
  h: number,
): { boxX: number; boxY: number; boxW: number; boxH: number } {
  const titleW = 360
  const boxH = 80
  const boxW = Math.min(w - SAFE * 2, titleW + 56)
  const boxY = Math.round(h * (kho === 'story' ? 0.22 : 0.18))
  return { boxX: (w - boxW) / 2, boxY, boxW, boxH }
}

async function veLogoVaDomain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dem: boolean,
  opts?: { mau: MauThiepId; kho: ThiepInput['kho'] },
) {
  const logoH = Math.round((LOGO_W * 365) / 1011)
  let logoX = w - SAFE - LOGO_W
  let logoY = h - SAFE - logoH

  // Bao lì xì feed: logo + tên miền trong khung vàng, cách viền ≥ 16 px
  if (opts?.mau === 'bao-li-xi' && opts.kho === 'feed') {
    const inset = 16
    const frameRight = (BAO_KHUNG_SRC.right / BAO_KHUNG_SRC.imgW) * w
    const frameBottom = (BAO_KHUNG_SRC.bottom / BAO_KHUNG_SRC.imgH) * h
    logoX = frameRight - inset - LOGO_W
    logoY = frameBottom - inset - logoH
  }

  roundRect(ctx, logoX - 8, logoY - 8, LOGO_W + 16, logoH + 16, 12)
  ctx.fillStyle = HAPPY.cream
  ctx.fill()
  try {
    const logo = await loadImage('/images/logo/logo-leu-bao-happy.svg')
    ctx.drawImage(logo, logoX, logoY, LOGO_W, logoH)
  } catch {
    ctx.fillStyle = HAPPY.navy
    ctx.font = `700 28px ${FONT}`
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText('Happy', logoX + 16, logoY + logoH / 2)
  }

  ctx.fillStyle = dem ? HAPPY.white : HAPPY.navy
  ctx.font = `700 28px ${FONT}`
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  ctx.fillText(LIEN_KET.domainThiep, logoX - 16, logoY + logoH / 2)
}

function veCauDoiDoc(
  ctx: CanvasRenderingContext2D,
  ve: string,
  stripX: number,
  layout: ReturnType<typeof layoutCauDoi>,
) {
  const words = tachChu(ve).slice(0, layout.maxWords)
  ctx.fillStyle = HAPPY.cream
  ctx.font = `700 ${layout.fontSize}px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const cx = stripX + layout.stripWidth / 2
  words.forEach((word, i) => {
    const y = layout.textStartY + i * layout.lineHeight
    ctx.fillText(word, cx, y)
  })
}

function veConGiapAnh(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  size: number,
) {
  const x = cx - size / 2
  const y = cy - size / 2
  ctx.drawImage(img, x, y, size, size)
}

/** Vẽ thiệp lên canvas đã có sẵn kích thước. */
export async function veThiep(canvas: HTMLCanvasElement, input: ThiepInput): Promise<void> {
  const { w, h } = KICH_THUOC[input.kho]
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Không tạo được canvas 2D')

  const nenUrl = urlNenThiep(input.mau)
  const giapUrl = urlConGiapAnh(input.rigId, poseThiep(input.mau))

  const [nenImg, giapImg] = await Promise.all([
    loadImage(nenUrl),
    loadImage(giapUrl),
    document.fonts.ready,
  ])

  const dem = input.mau === 'giao-thua' || !!input.nenDem
  const measureBold = (text: string, fontSize: number) => {
    ctx.font = `700 ${fontSize}px ${FONT}`
    return ctx.measureText(text).width
  }
  const measureAny = (text: string, fontPx: number, weight: 400 | 700) => {
    ctx.font = `${weight} ${fontPx}px ${FONT}`
    return ctx.measureText(text).width
  }

  const chu = layoutThiepChu({
    kho: input.kho,
    mau: input.mau,
    gui: input.gui,
    tu: input.tu,
    loiChuc: input.loiChuc,
    measure: measureAny,
  })

  const cauDoiLayout =
    input.mau === 'cau-doi'
      ? layoutCauDoi(input.kho, {
          ve1: input.ve1,
          ve2: input.ve2,
          measure: measureBold,
        })
      : null

  // --- Nền ảnh (chỉ mẫu đang chọn) ---
  veNenMau(ctx, input.mau, input.kho, nenImg, w, h)

  // Story tem-thu: che vòng đỏ trên nền (dễ bị cắt / lệch), rồi tự vẽ vòng mới.
  if (input.mau === 'tem-thu' && input.kho === 'story') {
    const goc = temStampNenTrenCanvas(input.kho, w, h)
    ctx.fillStyle = TEM_MAU_GIAY
    ctx.beginPath()
    ctx.arc(goc.cx, goc.cy, goc.r + 10, 0, Math.PI * 2)
    ctx.fill()
  }

  // Fallback màu nếu ảnh lỗi đã throw ở trên; không vẽ tay mai/pháo/khung cũ.

  let giapCy = chu.giapCy
  let giapSize = chu.giapSize

  // Giao thừa: đỉnh ảnh con giáp ≥ 30% chiều cao thiệp
  if (input.mau === 'giao-thua') {
    const minTop = h * 0.3
    const top = giapCy - giapSize / 2
    if (top < minTop) {
      giapCy = minTop + giapSize / 2
    }
  }

  // --- Họa tiết app tự vẽ (giữ) ---
  if (input.mau === 'kinh-lup') {
    const title = 'Soi vận may 2027'
    const titleBox = kinhLupTitleBox(input.kho, w, h)
    const circleR = Math.max(40, giapSize / 2 - 8)
    const minCy = titleBox.boxY + titleBox.boxH + 20 + circleR
    if (giapCy < minCy) giapCy = minCy

    // Vẽ vòng + con giáp trước, tiêu đề sau (nằm ngoài vòng, không bị che)
    ctx.strokeStyle = HAPPY.navy
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.arc(w / 2, giapCy, circleR, 0, Math.PI * 2)
    ctx.stroke()
    veConGiapAnh(ctx, giapImg, w / 2, giapCy, Math.max(80, giapSize - 40))

    ctx.save()
    ctx.globalAlpha = 0.85
    ctx.fillStyle = HAPPY.white
    roundRect(ctx, titleBox.boxX, titleBox.boxY, titleBox.boxW, titleBox.boxH, 16)
    ctx.fill()
    ctx.restore()
    ctx.fillStyle = HAPPY.navy
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `700 44px ${FONT}`
    ctx.fillText(title, w / 2, titleBox.boxY + titleBox.boxH / 2)
  } else if (input.mau === 'cau-doi' && cauDoiLayout) {
    const stripH = cauDoiLayout.stripBottom - cauDoiLayout.stripTop
    ctx.fillStyle = HAPPY.red
    roundRect(
      ctx,
      cauDoiLayout.stripLeftX,
      cauDoiLayout.stripTop,
      cauDoiLayout.stripWidth,
      stripH,
      16,
    )
    ctx.fill()
    roundRect(
      ctx,
      cauDoiLayout.stripRightX,
      cauDoiLayout.stripTop,
      cauDoiLayout.stripWidth,
      stripH,
      16,
    )
    ctx.fill()
    veCauDoiDoc(ctx, input.ve1 ?? '', cauDoiLayout.stripLeftX, cauDoiLayout)
    veCauDoiDoc(ctx, input.ve2 ?? '', cauDoiLayout.stripRightX, cauDoiLayout)
    const midY = (cauDoiLayout.stripTop + cauDoiLayout.stripBottom) / 2
    const cauGiap = Math.min(giapSize, cauDoiLayout.stripHeight * 0.45, w * 0.5)
    veConGiapAnh(ctx, giapImg, w / 2, midY, cauGiap)
  } else {
    veConGiapAnh(ctx, giapImg, w / 2, giapCy, giapSize)
  }

  // Tem thư: chữ 2 dòng nằm trọn trong vòng; story tự vẽ vòng đỏ
  if (input.mau === 'tem-thu') {
    const stamp = temStampTrenCanvas(input.kho, w, h)
    if (input.kho === 'story') {
      ctx.strokeStyle = HAPPY.red
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.arc(stamp.cx, stamp.cy, stamp.r, 0, Math.PI * 2)
      ctx.stroke()
    }
    const chuTem = temChuNamTrongVong(stamp.r, (text, fontPx) => {
      ctx.font = `700 ${fontPx}px ${FONT}`
      return ctx.measureText(text).width
    })
    ctx.fillStyle = HAPPY.red
    ctx.font = `700 ${chuTem.font}px ${FONT}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(chuTem.lines[0], stamp.cx, stamp.cy - chuTem.lineGap / 2)
    ctx.fillText(chuTem.lines[1], stamp.cx, stamp.cy + chuTem.lineGap / 2)
  }

  // --- Gửi / Từ / lời chúc ---
  let guiY = chu.guiY
  let tuY = chu.tuY
  let loiY = chu.loiY
  if (input.mau === 'cau-doi' && cauDoiLayout) {
    guiY = cauDoiLayout.guiTuTop
    tuY = guiY + chu.guiLayout.height + 16
    loiY = tuY + chu.tuLayout.height + 24
  }

  const loiH =
    input.mau !== 'cau-doi' && chu.loiLines.length > 0
      ? chu.loiLines.length * (chu.loiSize + 12)
      : 0
  const textTop = guiY - 16
  const textBottom =
    input.mau === 'cau-doi'
      ? tuY + chu.tuLayout.height + 16
      : loiY + loiH + 16
  const textBlockH = Math.max(80, textBottom - textTop)

  // Bao lì xì: tấm navy mờ 85% bo 24px sau khối chữ (tăng tương phản)
  if (input.mau === 'bao-li-xi') {
    const padX = 20
    const panelX = Math.max(SAFE, chu.textX - padX)
    const panelW = Math.min(w - SAFE * 2, chu.textW + padX * 2)
    ctx.save()
    ctx.globalAlpha = 0.85
    ctx.fillStyle = '#1F3A68'
    roundRect(ctx, panelX, textTop, panelW, textBlockH, 24)
    ctx.fill()
    ctx.restore()
  }

  ctx.fillStyle =
    dem || input.mau === 'bao-li-xi' || input.mau === 'giao-thua'
      ? HAPPY.white
      : HAPPY.navy
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.font = `700 ${chu.guiLayout.fontSize}px ${FONT}`
  chu.guiLayout.lines.forEach((line, i) => {
    ctx.fillText(line, chu.textX, guiY + i * (chu.guiLayout.fontSize + 8))
  })
  ctx.font = `700 ${chu.tuLayout.fontSize}px ${FONT}`
  chu.tuLayout.lines.forEach((line, i) => {
    ctx.fillText(line, chu.textX, tuY + i * (chu.tuLayout.fontSize + 8))
  })

  if (input.mau !== 'cau-doi' && chu.loiLines.length > 0) {
    ctx.font = `400 ${chu.loiSize}px ${FONT}`
    const lineH = chu.loiSize + 12
    chu.loiLines.forEach((line, i) => {
      ctx.fillText(line, chu.textX, loiY + i * lineH)
    })
  }

  await veLogoVaDomain(ctx, w, h, dem || input.mau === 'bao-li-xi', {
    mau: input.mau,
    kho: input.kho,
  })
}

export function canvasToJpegBlob(canvas: HTMLCanvasElement, quality = 0.9): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Không xuất được ảnh'))
        else resolve(blob)
      },
      'image/jpeg',
      quality,
    )
  })
}

export function canvasToJpegDataUrl(canvas: HTMLCanvasElement, quality = 0.9): string {
  return canvas.toDataURL('image/jpeg', quality)
}
