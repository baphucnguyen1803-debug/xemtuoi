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
    // Căn phải để vòng đỏ tem không bị cắt khỏi vùng an toàn
    drawCover(ctx, img, w, h, true)
  } else drawCover(ctx, img, w, h)
}

/** Tâm / bán kính vòng tem trên canvas (sau cover hoặc stretch). */
export function temStampTrenCanvas(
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
    // Tiêu đề dưới dải hoạ tiết + nền trắng 85% bo góc (không đè hoa/đồng xu)
    const title = 'Soi vận may 2027'
    ctx.font = `700 48px ${FONT}`
    const tw = ctx.measureText(title).width
    const titleY = Math.max(SAFE + 200, Math.round(h * 0.22))
    const padX = 28
    const padY = 16
    const boxW = tw + padX * 2
    const boxH = 48 + padY * 2
    const boxX = (w - boxW) / 2
    const boxY = titleY
    ctx.save()
    ctx.globalAlpha = 0.85
    ctx.fillStyle = HAPPY.white
    roundRect(ctx, boxX, boxY, boxW, boxH, 16)
    ctx.fill()
    ctx.restore()
    ctx.fillStyle = HAPPY.navy
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(title, w / 2, boxY + boxH / 2)

    ctx.strokeStyle = HAPPY.navy
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.arc(w / 2, giapCy, Math.max(40, giapSize / 2 - 8), 0, Math.PI * 2)
    ctx.stroke()
    veConGiapAnh(ctx, giapImg, w / 2, giapCy, Math.max(80, giapSize - 40))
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

  // Tem thư: dấu bưu điện căn giữa vòng đỏ nền; chữ ≥ 28 px
  if (input.mau === 'tem-thu') {
    const stamp = temStampTrenCanvas(input.kho, w, h)
    // Story: đảm bảo vòng nằm trong vùng an toàn
    const cx = Math.min(stamp.cx, w - SAFE - stamp.r)
    const cy = Math.max(stamp.cy, SAFE + stamp.r)
    ctx.fillStyle = HAPPY.red
    ctx.font = `700 28px ${FONT}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('Xuân Đinh Mùi', cx, cy - 16)
    ctx.fillText('2027', cx, cy + 18)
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
