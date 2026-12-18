import { HAPPY } from '../brand/happy'
import { CON_GIAP_TEN } from '../lib/rig'
import { KICH_THUOC, LOGO_W, SAFE, type ThiepInput } from './types'
import { LIEN_KET } from '../config/lien-ket'
import { layoutCauDoi, tachChu } from './cau-doi-layout'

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

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 5,
) {
  const words = text.trim().split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  const shown = lines.slice(0, maxLines)
  shown.forEach((l, i) => {
    ctx.fillText(l, x, y + i * lineHeight)
  })
  return shown.length * lineHeight
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Không tải được ảnh: ${src}`))
    img.src = src
  })
}

async function veLogoVaDomain(ctx: CanvasRenderingContext2D, w: number, h: number, dem: boolean) {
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

function veConGiapPlaceholder(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  ten: string,
) {
  ctx.fillStyle = HAPPY.cream
  roundRect(ctx, cx - size / 2, cy - size / 2, size, size, 24)
  ctx.fill()
  ctx.strokeStyle = HAPPY.teal
  ctx.lineWidth = 6
  ctx.stroke()
  ctx.fillStyle = HAPPY.navy
  ctx.font = `700 48px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(ten, cx, cy)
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

/** Vẽ thiệp lên canvas đã có sẵn kích thước. */
export async function veThiep(canvas: HTMLCanvasElement, input: ThiepInput): Promise<void> {
  await document.fonts.ready
  const { w, h } = KICH_THUOC[input.kho]
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Không tạo được canvas 2D')

  const dem = input.mau === 'giao-thua' || !!input.nenDem
  const tenGiap = CON_GIAP_TEN[input.rigId]
  const measure = (text: string, fontSize: number) => {
    ctx.font = `700 ${fontSize}px ${FONT}`
    return ctx.measureText(text).width
  }
  const cauDoiLayout =
    input.mau === 'cau-doi'
      ? layoutCauDoi(input.kho, { ve1: input.ve1, ve2: input.ve2, measure })
      : null

  const logoH = Math.round((LOGO_W * 365) / 1011)
  const logoZoneTop = h - SAFE - logoH - 16

  // --- Nền ---
  if (input.mau === 'giao-thua') {
    ctx.fillStyle = HAPPY.navy
    ctx.fillRect(0, 0, w, h)
    for (const [x, y, c] of [
      [200, 280, HAPPY.orange],
      [800, 220, HAPPY.teal],
      [540, 160, HAPPY.red],
    ] as const) {
      ctx.strokeStyle = c
      ctx.lineWidth = 3
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + Math.cos(ang) * 40, y + Math.sin(ang) * 40)
        ctx.stroke()
      }
    }
  } else if (input.mau === 'bao-li-xi') {
    // Hạ hộp navy; tiêu đề nằm trong hộp, cách viền cam
    ctx.fillStyle = HAPPY.red
    ctx.fillRect(0, 0, w, h)
    const boxX = 80
    const boxY = 200
    const boxW = w - 160
    const boxH = h - boxY - 200
    ctx.fillStyle = HAPPY.navy
    roundRect(ctx, boxX, boxY, boxW, boxH, 32)
    ctx.fill()
    ctx.strokeStyle = HAPPY.orange
    ctx.lineWidth = 10
    ctx.stroke()
    ctx.fillStyle = HAPPY.white
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.font = `700 48px ${FONT}`
    ctx.fillText('Chúc mừng năm mới', w / 2, boxY + 36)
  } else if (input.mau === 'tem-thu') {
    ctx.fillStyle = HAPPY.cream
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = HAPPY.navy
    ctx.lineWidth = 8
    ctx.strokeRect(SAFE, SAFE, w - SAFE * 2, h - SAFE * 2 - 100)
  } else {
    ctx.fillStyle = HAPPY.sky
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = HAPPY.orange
    for (const [x, y] of [
      [140, 200],
      [200, 260],
      [160, 320],
      [900, 240],
      [940, 300],
    ] as const) {
      ctx.beginPath()
      ctx.arc(x, y, 18, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // --- Tiêu đề + con giáp ---
  let giapCy: number
  let giapSize: number
  if (input.mau === 'kinh-lup') {
    ctx.fillStyle = dem ? HAPPY.white : HAPPY.navy
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.font = `700 52px ${FONT}`
    ctx.fillText('Soi vận may 2027', w / 2, SAFE + 20)
    giapCy = input.kho === 'story' ? 520 : 420
    giapSize = input.kho === 'story' ? 420 : 320
    ctx.strokeStyle = HAPPY.navy
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.arc(w / 2, giapCy, giapSize / 2 - 20, 0, Math.PI * 2)
    ctx.stroke()
    veConGiapPlaceholder(ctx, w / 2, giapCy, giapSize - 80, tenGiap)
  } else if (input.mau === 'cau-doi' && cauDoiLayout) {
    ctx.fillStyle = dem ? HAPPY.white : HAPPY.navy
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.font = `700 52px ${FONT}`
    ctx.fillText('Xuân Đinh Mùi 2027', w / 2, SAFE + 20)
    const stripH = cauDoiLayout.stripBottom - cauDoiLayout.stripTop
    ctx.fillStyle = HAPPY.red
    roundRect(ctx, cauDoiLayout.stripLeftX, cauDoiLayout.stripTop, cauDoiLayout.stripWidth, stripH, 16)
    ctx.fill()
    roundRect(ctx, cauDoiLayout.stripRightX, cauDoiLayout.stripTop, cauDoiLayout.stripWidth, stripH, 16)
    ctx.fill()
    veCauDoiDoc(ctx, input.ve1 ?? '', cauDoiLayout.stripLeftX, cauDoiLayout)
    veCauDoiDoc(ctx, input.ve2 ?? '', cauDoiLayout.stripRightX, cauDoiLayout)
    giapCy = Math.min(
      (cauDoiLayout.stripTop + cauDoiLayout.stripBottom) / 2,
      cauDoiLayout.guiTuTop - 180,
    )
    giapSize = Math.min(input.kho === 'story' ? 360 : 260, cauDoiLayout.stripHeight * 0.5)
    veConGiapPlaceholder(ctx, w / 2, giapCy, giapSize, tenGiap)
  } else if (input.mau === 'bao-li-xi') {
    giapCy = input.kho === 'story' ? 560 : 480
    giapSize = input.kho === 'story' ? 400 : 300
    veConGiapPlaceholder(ctx, w / 2, giapCy, giapSize, tenGiap)
  } else {
    ctx.fillStyle = dem ? HAPPY.white : HAPPY.navy
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.font = `700 52px ${FONT}`
    ctx.fillText('Chúc mừng năm mới', w / 2, SAFE + 20)
    giapCy = input.kho === 'story' ? 560 : 450
    giapSize = input.kho === 'story' ? 440 : 340
    veConGiapPlaceholder(ctx, w / 2, giapCy, giapSize, tenGiap)
  }

  if (input.mau === 'tem-thu') {
    ctx.strokeStyle = HAPPY.red
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.arc(w - SAFE - 120, SAFE + 120, 70, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = HAPPY.red
    ctx.font = `600 22px ${FONT}`
    ctx.textAlign = 'center'
    ctx.fillText('Xuân Đinh Mùi', w - SAFE - 120, SAFE + 110)
    ctx.fillText('2027', w - SAFE - 120, SAFE + 140)
  }

  // --- Gửi / Từ / lời chúc (48 / 52–56 px, tối đa 5 dòng) ---
  const guiTuTop =
    input.mau === 'cau-doi' && cauDoiLayout
      ? cauDoiLayout.guiTuTop
      : input.kho === 'story'
        ? Math.max(giapCy! + giapSize! / 2 + 40, (giapCy! + logoZoneTop) / 2 - 80)
        : logoZoneTop - 280

  // Không đè logo
  const y = Math.min(guiTuTop, logoZoneTop - 220)

  ctx.fillStyle = dem || input.mau === 'bao-li-xi' ? HAPPY.white : HAPPY.navy
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.font = `700 48px ${FONT}`
  const boxX = SAFE + 24
  const boxW = w - SAFE * 2 - LOGO_W - 48

  ctx.fillText(`Gửi: ${input.gui || '…'}`, boxX, y)
  ctx.fillText(`Từ: ${input.tu || '…'}`, boxX, y + 64)

  if (input.mau !== 'cau-doi') {
    const loiSize = input.kho === 'story' ? 56 : 52
    ctx.font = `400 ${loiSize}px ${FONT}`
    wrapText(ctx, input.loiChuc, boxX, y + 150, boxW, loiSize + 12, 5)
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
