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

/** Cover: cắt giữa, phủ kín canvas. */
function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight)
  const dw = img.naturalWidth * scale
  const dh = img.naturalHeight * scale
  const dx = (w - dw) / 2
  const dy = (h - dh) / 2
  ctx.drawImage(img, dx, dy, dw, dh)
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
  else drawCover(ctx, img, w, h)
}

async function veLogoVaDomain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dem: boolean,
) {
  const logoH = Math.round((LOGO_W * 365) / 1011)
  const logoX = w - SAFE - LOGO_W
  const logoY = h - SAFE - logoH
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
    ctx.fillStyle = dem ? HAPPY.white : HAPPY.navy
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.font = `700 52px ${FONT}`
    ctx.fillText('Soi vận may 2027', w / 2, SAFE + 20)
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

  // Tem thư: dấu bưu điện trong vòng đỏ sẵn trên nền (góc trên phải)
  if (input.mau === 'tem-thu') {
    const stampCx = w - SAFE - 120
    const stampCy = SAFE + 120
    ctx.fillStyle = HAPPY.red
    ctx.font = `600 22px ${FONT}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('Xuân Đinh Mùi', stampCx, stampCy - 12)
    ctx.fillText('2027', stampCx, stampCy + 16)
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

  await veLogoVaDomain(ctx, w, h, dem || input.mau === 'bao-li-xi')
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
