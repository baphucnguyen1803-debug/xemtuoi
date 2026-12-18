import { HAPPY } from '../brand/happy'
import { CON_GIAP_TEN } from '../lib/rig'
import { KICH_THUOC, LOGO_W, SAFE, type ThiepInput } from './types'
import { LIEN_KET } from '../config/lien-ket'
import { layoutCauDoi, tachChu } from './cau-doi-layout'
import { layoutThiepChu } from './thiep-chu-layout'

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
  ctx.font = `700 ${Math.max(28, Math.floor(size * 0.18))}px ${FONT}`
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
          // đồng bộ guiTuTop với layout chữ
        })
      : null

  // --- Nền ---
  if (input.mau === 'giao-thua') {
    ctx.fillStyle = HAPPY.navy
    ctx.fillRect(0, 0, w, h)
    // Pháo hoa vẽ sau khi biết giapCy — tạm bỏ, vẽ bên dưới sau layout
  } else if (input.mau === 'bao-li-xi') {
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

  // --- Tiêu đề + con giáp (theo layout đã fit chiều cao) ---
  const giapCy = chu.giapCy
  const giapSize = chu.giapSize
  const giapTop = giapCy - giapSize / 2

  // Pháo hoa giao thừa: dời lên trên, không chạm khung con giáp (story)
  if (input.mau === 'giao-thua') {
    const burstR = 36
    const maxY = Math.max(SAFE + 50, giapTop - burstR - 24)
    const bursts: Array<[number, number, string]> = [
      [180, Math.min(110, maxY), HAPPY.orange],
      [900, Math.min(90, maxY - 10), HAPPY.teal],
      [540, Math.min(70, maxY - 20), HAPPY.red],
    ]
    for (const [x, y, c] of bursts) {
      ctx.strokeStyle = c
      ctx.lineWidth = 3
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + Math.cos(ang) * burstR, y + Math.sin(ang) * burstR)
        ctx.stroke()
      }
    }
  }

  if (input.mau === 'kinh-lup') {
    ctx.fillStyle = dem ? HAPPY.white : HAPPY.navy
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.font = `700 52px ${FONT}`
    ctx.fillText('Soi vận may 2027', w / 2, SAFE + 20)
    ctx.strokeStyle = HAPPY.navy
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.arc(w / 2, giapCy, Math.max(40, giapSize / 2 - 20), 0, Math.PI * 2)
    ctx.stroke()
    veConGiapPlaceholder(ctx, w / 2, giapCy, Math.max(80, giapSize - 80), tenGiap)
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
    const midY = (cauDoiLayout.stripTop + cauDoiLayout.stripBottom) / 2
    const cauGiap = Math.min(giapSize, cauDoiLayout.stripHeight * 0.45)
    veConGiapPlaceholder(ctx, w / 2, midY, cauGiap, tenGiap)
  } else if (input.mau === 'bao-li-xi') {
    veConGiapPlaceholder(ctx, w / 2, giapCy, giapSize, tenGiap)
  } else {
    ctx.fillStyle = dem ? HAPPY.white : HAPPY.navy
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.font = `700 52px ${FONT}`
    ctx.fillText('Chúc mừng năm mới', w / 2, SAFE + 20)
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

  // --- Gửi / Từ / lời chúc (đã đo fit; tên có thể 2 dòng) ---
  let guiY = chu.guiY
  let tuY = chu.tuY
  let loiY = chu.loiY
  if (input.mau === 'cau-doi' && cauDoiLayout) {
    guiY = cauDoiLayout.guiTuTop
    tuY = guiY + chu.guiLayout.height + 16
    loiY = tuY + chu.tuLayout.height + 24
  }

  ctx.fillStyle = dem || input.mau === 'bao-li-xi' ? HAPPY.white : HAPPY.navy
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
