import { poseThiep, urlConGiapAnh, urlNenThiep } from '../lib/con-giap-anh'
import { mauNhanChoMau, rgba, type MauNhanVe } from './mau-nhan'
import { assetUrl, tenMienTrenThiep } from '../lib/duong-dan'
import { layoutThiepVe, type FontKind, type MeasureVe, type ThiepVeLayout } from './thiep-ve-layout'
import { KICH_THUOC, type KhoThiep, type MauThiepId, type ThiepInput } from './types'
import { cauHinhNenMoi, type KhoiChu } from './mau-nen-moi'

export { TOP_SAFE_STORY } from './thiep-ve-layout'


const BVP = '"Be Vietnam Pro"'
const PF = '"Playfair Display"'
const DS = '"Dancing Script"'

/** Chuỗi có dấu để nạp và kiểm tra font trước khi vẽ. */
export const CHUOI_FONT_THIEP = 'Gửi bớt lời chúc Đinh Mùi ĂÂÊÔƠƯ'.normalize('NFC')

const FONT_CAN_TAI = [
  `400 44px ${BVP}`,
  `500 44px ${BVP}`,
  `600 32px ${BVP}`,
  `800 40px ${BVP}`,
  `800 40px ${PF}`,
  `900 140px ${PF}`,
  `700 112px ${DS}`,
] as const

/** Ba họ font thiệp, kiểm tra trước khi vẽ. */
export const FONT_THIEP_CHECK = [
  `500 44px ${BVP}`,
  `900 140px ${PF}`,
  `700 112px ${DS}`,
] as const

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

const FOOT_H = 76

type Ctx = CanvasRenderingContext2D

function nfc(s: string | undefined): string {
  return (s ?? '').normalize('NFC')
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Không tải được ảnh: ${src}`))
    img.src = src
  })
}

export async function chuanBiFontThiep(): Promise<void> {
  const mau = CHUOI_FONT_THIEP
  await Promise.all(FONT_CAN_TAI.map((spec) => document.fonts.load(spec, mau)))
  await document.fonts.ready
}

export function kiemTraFontThiep(): boolean {
  const mau = CHUOI_FONT_THIEP
  return FONT_THIEP_CHECK.every((spec) => document.fonts.check(spec, mau))
}

function drawCover(ctx: Ctx, img: HTMLImageElement, w: number, h: number) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight)
  const dw = img.naturalWidth * scale
  const dh = img.naturalHeight * scale
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
}

/** Khung vàng / viền tem: khổ feed kéo vừa khung để không cắt viền. */
function drawStretch(ctx: Ctx, img: HTMLImageElement, w: number, h: number) {
  ctx.drawImage(img, 0, 0, w, h)
}

function veNen(ctx: Ctx, mau: MauThiepId, kho: KhoThiep, img: HTMLImageElement, w: number, h: number) {
  // Nền mới đã dựng sẵn đúng khổ 1080×1920 / 1080×1350.
  if (cauHinhNenMoi(mau)) drawStretch(ctx, img, w, h)
  else if (kho === 'feed' && (mau === 'bao-li-xi' || mau === 'tem-thu')) drawStretch(ctx, img, w, h)
  else drawCover(ctx, img, w, h)
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

function setFont(ctx: Ctx, weight: number, size: number, family: string, spacing = '0px') {
  ctx.font = `${weight} ${size}px ${family}`
  ctx.letterSpacing = spacing
}

function fillGold(ctx: Ctx, y: number, h: number) {
  const g = ctx.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, '#FFF3C4')
  g.addColorStop(0.45, '#FFD24D')
  g.addColorStop(1, '#E39A12')
  ctx.fillStyle = g
}

function veChuGiua(
  ctx: Ctx,
  text: string,
  cx: number,
  y: number,
  opts: {
    weight: number
    size: number
    family: string
    color?: string
    gold?: boolean
    spacing?: string
    shadow?: { x: number; y: number; blur: number; color: string }
    hard?: { dy: number; color: string }
  },
) {
  const chu = nfc(text)
  setFont(ctx, opts.weight, opts.size, opts.family, opts.spacing ?? '0px')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  if (opts.hard) {
    ctx.save()
    ctx.shadowColor = 'transparent'
    ctx.fillStyle = opts.hard.color
    ctx.fillText(chu, cx, y + opts.hard.dy)
    ctx.restore()
  }
  if (opts.shadow) {
    ctx.shadowColor = opts.shadow.color
    ctx.shadowBlur = opts.shadow.blur
    ctx.shadowOffsetX = opts.shadow.x
    ctx.shadowOffsetY = opts.shadow.y
  } else {
    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0
  }
  if (opts.gold) fillGold(ctx, y, opts.size)
  else ctx.fillStyle = opts.color ?? '#000'
  ctx.fillText(chu, cx, y)
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  ctx.letterSpacing = '0px'
}

function veConGiap(
  ctx: Ctx,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number,
  shadow: { blur: number; dy: number; color: string },
) {
  ctx.save()
  ctx.shadowColor = shadow.color
  ctx.shadowBlur = shadow.blur
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = shadow.dy
  ctx.drawImage(img, x, y, size, size)
  ctx.restore()
}

function vongTron(
  ctx: Ctx,
  cx: number,
  cy: number,
  r: number,
  stops: Array<[number, string]>,
  focusX = 0.5,
  focusY = 0.4,
) {
  const g = ctx.createRadialGradient(cx - r + focusX * r * 2, cy - r + focusY * r * 2, r * 0.05, cx, cy, r)
  for (const [t, c] of stops) g.addColorStop(t, c)
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = g
  ctx.fill()
}

function vienNgoai(ctx: Ctx, cx: number, cy: number, r: number, rings: Array<[number, string]>) {
  // rings: [độ dày tính từ mép đĩa ra ngoài, màu] — vẽ từ ngoài vào
  let outer = r
  for (const [day] of rings) outer += day
  for (let i = rings.length - 1; i >= 0; i--) {
    const [day, mau] = rings[i]
    ctx.beginPath()
    ctx.arc(cx, cy, outer, 0, Math.PI * 2)
    ctx.fillStyle = mau
    ctx.fill()
    outer -= day
  }
}

async function veChanThiep(ctx: Ctx, w: number, mauChu: string, footerY: number, nenChan?: string) {
  const domain = nfc(tenMienTrenThiep())
  const nhan = nfc(`Làm thiệp tại ${domain}`)
  const fontPx = 26
  setFont(ctx, 600, fontPx, BVP)
  const textW = ctx.measureText(nhan).width
  let logo: HTMLImageElement | null = null
  try {
    logo = await loadImage(assetUrl('images/logo/logo-leu-bao-happy.svg'))
  } catch {
    logo = null
  }
  const logoH = 52
  const logoW = logo ? Math.round((logoH * 1011) / 365) : 120
  const padX = 20
  const padY = 12
  const boxW = logoW + padX * 2
  const boxH = FOOT_H
  const gap = 20
  const total = textW + gap + boxW
  const x0 = (w - total) / 2
  const boxY = footerY
  const midY = boxY + boxH / 2

  if (nenChan) {
    ctx.save()
    roundRect(ctx, x0 - 28, boxY - 10, total + 56, boxH + 20, (boxH + 20) / 2)
    ctx.fillStyle = nenChan
    ctx.fill()
    ctx.restore()
  }

  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.12)'
  ctx.shadowBlur = 10
  ctx.shadowOffsetY = 2
  roundRect(ctx, x0 + textW + gap, boxY, boxW, boxH, 18)
  ctx.fillStyle = '#FFF7E8'
  ctx.fill()
  ctx.restore()

  if (logo) ctx.drawImage(logo, x0 + textW + gap + padX, boxY + padY, logoW, logoH)
  else {
    setFont(ctx, 700, 28, BVP)
    ctx.fillStyle = '#051A3D'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('Happy', x0 + textW + gap + boxW / 2, midY)
  }

  setFont(ctx, 600, fontPx, BVP)
  ctx.fillStyle = mauChu
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.letterSpacing = '0px'
  ctx.fillText(nhan, x0, midY)
}

function veLien(
  ctx: Ctx,
  ve: string,
  x: number,
  y: number,
  w: number,
  h: number,
  fontPx = 44,
) {
  const g = ctx.createLinearGradient(x, y, x, y + h)
  g.addColorStop(0, '#D7261C')
  g.addColorStop(1, '#B5170F')
  ctx.save()
  ctx.shadowColor = 'rgba(120,20,10,0.3)'
  ctx.shadowBlur = 24
  ctx.shadowOffsetY = 12
  roundRect(ctx, x, y, w, h, 10)
  ctx.fillStyle = g
  ctx.fill()
  ctx.restore()

  // Viền trong: 4px vàng, 4px đỏ, 2px vàng
  const rings: Array<[number, string]> = [
    [4, '#E9B23C'],
    [4, '#B5170F'],
    [2, '#E9B23C'],
  ]
  let inset = 0
  for (const [day, mau] of rings) {
    ctx.strokeStyle = mau
    ctx.lineWidth = day
    roundRect(ctx, x + inset + day / 2, y + inset + day / 2, w - inset * 2 - day, h - inset * 2 - day, Math.max(2, 10 - inset))
    ctx.stroke()
    inset += day
  }

  const words = nfc(ve).trim().split(/\s+/).filter(Boolean)
  ctx.fillStyle = '#FFD86B'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const pad = 18
  const innerTop = y + pad
  const innerH = h - pad * 2
  words.forEach((word, i) => {
    const cy = innerTop + ((i + 0.5) * innerH) / Math.max(1, words.length)
    let size = fontPx
    setFont(ctx, 900, size, PF)
    // Giữ story ~44px và feed ~34px; chỉ co khi một chữ vẫn rộng hơn lòng liễn.
    while (size > 18 && ctx.measureText(word).width > w - 12) {
      size -= 1
      setFont(ctx, 900, size, PF)
    }
    ctx.fillText(word, x + w / 2, cy)
  })
}

function veTemRangCua(ctx: Ctx, x: number, y: number, w: number, h: number) {
  const tooth = 16
  ctx.beginPath()
  const stepX = w / Math.max(8, Math.round(w / tooth))
  const stepY = h / Math.max(8, Math.round(h / tooth))
  ctx.moveTo(x, y)
  for (let px = x; px < x + w - 0.5; px += stepX) {
    const nx = Math.min(x + w, px + stepX)
    ctx.quadraticCurveTo((px + nx) / 2, y - stepX * 0.42, nx, y)
  }
  for (let py = y; py < y + h - 0.5; py += stepY) {
    const ny = Math.min(y + h, py + stepY)
    ctx.quadraticCurveTo(x + w + stepY * 0.42, (py + ny) / 2, x + w, ny)
  }
  for (let px = x + w; px > x + 0.5; px -= stepX) {
    const nx = Math.max(x, px - stepX)
    ctx.quadraticCurveTo((px + nx) / 2, y + h + stepX * 0.42, nx, y + h)
  }
  for (let py = y + h; py > y + 0.5; py -= stepY) {
    const ny = Math.max(y, py - stepY)
    ctx.quadraticCurveTo(x - stepY * 0.42, (py + ny) / 2, x, ny)
  }
  ctx.closePath()
  ctx.save()
  ctx.shadowColor = 'rgba(90,50,20,0.22)'
  ctx.shadowBlur = 34
  ctx.shadowOffsetY = 16
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.restore()
  ctx.strokeStyle = '#F8EBD6'
  ctx.lineWidth = 3
  ctx.setLineDash([2, 7])
  ctx.stroke()
  ctx.setLineDash([])
}

function veDauBuuDien(ctx: Ctx, x: number, y: number, scale: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((-12 * Math.PI) / 180)
  ctx.scale(scale, scale)
  ctx.strokeStyle = '#2B4C8C'
  ctx.globalAlpha = 0.7
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.arc(90, 100, 78, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(90, 100, 64, 0, Math.PI * 2)
  ctx.stroke()
  const wave = (yy: number) => {
    ctx.beginPath()
    ctx.moveTo(175, yy)
    ctx.quadraticCurveTo(195, yy - 14, 215, yy)
    ctx.quadraticCurveTo(235, yy + 14, 255, yy)
    ctx.quadraticCurveTo(275, yy - 14, 295, yy)
    ctx.stroke()
  }
  wave(60)
  wave(100)
  wave(140)
  ctx.globalAlpha = 0.75
  ctx.fillStyle = '#2B4C8C'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  setFont(ctx, 800, 22, BVP)
  ctx.fillText('XUÂN', 90, 92)
  setFont(ctx, 800, 28, BVP)
  ctx.fillText('2027', 90, 124)
  ctx.restore()
}

function veMay(ctx: Ctx, x: number, y: number, w: number, h: number) {
  const sx = w / 700
  const sy = h / 150
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(sx, sy)
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.ellipse(350, 110, 330, 44, 0, 0, Math.PI * 2)
  ctx.fill()
  for (const [cx, cy, r] of [
    [170, 86, 60],
    [290, 64, 74],
    [430, 70, 70],
    [545, 90, 54],
  ] as const) {
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function khoiTheoMau(mau: MauThiepId): KhoiChu {
  const moi = cauHinhNenMoi(mau)
  if (moi) return moi.chu
  switch (mau) {
    case 'bao-li-xi':
      return {
        eyebrow: 'Xuân Đinh Mùi · 2027',
        eyebrowColor: '#FFD77A',
        titleLines: ['Chúc Mừng', 'Năm Mới'],
        titleColor: '#FFD24D',
        gold: true,
        hardShadow: { dy: 4, color: '#8E140C' },
        toColor: '#FFD24D',
        wishMax: 840,
        fromColor: '#FFD24D',
        footColor: '#FFE7B0',
        wishColor: '#FFF1D6',
      }
    case 'cau-doi':
      return {
        eyebrow: 'Xuân Đinh Mùi · 2027',
        eyebrowColor: '#C0392B',
        titleLines: ['Chúc Mừng', 'Năm Mới'],
        titleColor: '#C8241B',
        gold: false,
        toColor: '#C8241B',
        wishMax: 720,
        fromColor: '#C8241B',
        footColor: '#8A6E5E',
        wishColor: '#4A362B',
      }
    case 'giao-thua':
      return {
        eyebrow: 'Giao thừa · Đinh Mùi 2027',
        eyebrowColor: '#9FD8FF',
        titleLines: ['Chúc Mừng', 'Năm Mới'],
        titleColor: '#FFD24D',
        gold: true,
        glow: { blur: 22, color: 'rgba(255,200,90,0.45)' },
        toColor: '#FFD366',
        wishMax: 840,
        fromColor: '#FFD366',
        footColor: '#C8D6F5',
        wishColor: '#EEF3FF',
      }
    case 'kinh-lup':
      return {
        eyebrow: 'Soi vận may · Xuân 2027',
        eyebrowColor: '#C8241B',
        titleLines: ['Năm Mới', 'Phát Lộc'],
        titleColor: '#173A6A',
        titleSecond: '#D2261B',
        gold: false,
        toColor: '#D2261B',
        wishMax: 840,
        fromColor: '#D2261B',
        footColor: '#173A6A',
        wishColor: '#173A6A',
      }
    case 'tem-thu':
      return {
        eyebrow: 'BƯU THIẾP TẾT · 2027',
        eyebrowColor: '#C0392B',
        titleLines: ['Thư Chúc', 'Năm Mới'],
        titleColor: '#C8241B',
        gold: false,
        toColor: '#C8241B',
        wishMax: 860,
        fromColor: '#C8241B',
        footColor: '#8A6E5E',
        wishColor: '#3E2C22',
      }
    default:
      return {
        eyebrow: 'Xuân Đinh Mùi · 2027',
        eyebrowColor: '#C8241B',
        titleLines: ['Chúc Mừng', 'Năm Mới'],
        titleColor: '#163D73',
        titleSecond: '#D2261B',
        gold: false,
        toColor: '#D2261B',
        wishMax: 840,
        fromColor: '#D2261B',
        footColor: '#163D73',
        wishColor: '#163D73',
      }
  }
}

/** Bảng màu nhấn: tiêu đề, tên Gửi, chữ ký. Lời chúc, dòng trên, chân thiệp giữ màu mẫu. */
function apDungMauNhan(spec: KhoiChu, nhan: MauNhanVe): KhoiChu {
  return {
    ...spec,
    titleColor: nhan.chu,
    titleSecond: spec.titleSecond ? nhan.chu2 : undefined,
    gold: false,
    hardShadow: undefined,
    toColor: nhan.chu,
    fromColor: nhan.chu,
  }
}

function measureCanvas(ctx: Ctx): MeasureVe {
  return (text, fontPx, kind: FontKind, spacing = 0) => {
    const family = kind === 'dancing' ? DS : kind === 'playfair' ? PF : BVP
    const weight = kind === 'dancing' ? 700 : kind === 'playfair' ? 900 : 600
    setFont(ctx, weight, fontPx, family, `${spacing}px`)
    const width = ctx.measureText(text).width
    ctx.letterSpacing = '0px'
    return width
  }
}

function veTheoLayout(
  ctx: Ctx,
  layout: ThiepVeLayout,
  mau: MauThiepId,
  spec: KhoiChu,
  giapImg: HTMLImageElement,
  feed: boolean,
  nhan: MauNhanVe | null,
) {
  const cx = layout.w / 2
  if (mau === 'cau-doi') {
    for (const b of layout.banners) veLien(ctx, b.words.join(' '), b.x, b.y, b.w, b.h, b.font)
  }

  const align = layout.eyebrow.align
  const veDong = (text: string, y: number, size: number, opts: Parameters<typeof veChuGiua>[4]) => {
    if (align === 'center') veChuGiua(ctx, text, cx, y, { ...opts, size })
    else {
      setFont(ctx, opts.weight, size, opts.family, opts.spacing ?? '0px')
      ctx.fillStyle = opts.gold ? '#FFD24D' : (opts.color ?? '#000')
      ctx.textAlign = align
      ctx.textBaseline = 'top'
      const x = align === 'right' ? layout.eyebrow.x + layout.eyebrow.w : layout.eyebrow.x
      ctx.fillText(text.normalize('NFC'), x, y)
      ctx.letterSpacing = '0px'
    }
  }

  veDong(layout.eyebrow.text ?? '', layout.eyebrow.y, layout.eyebrow.size, {
    weight: 600,
    size: layout.eyebrow.size,
    family: BVP,
    color: spec.eyebrowColor,
    spacing: `${layout.eyebrow.size * 0.3}px`,
  })

  layout.title.lines?.forEach((line, i) => {
    const color = i === 1 && spec.titleSecond ? spec.titleSecond : spec.titleColor
    if (feed && spec.titleSecond && layout.title.lines?.length === 1) {
      const giua = line.split(' ').length > 2 ? 2 : 1
      const parts = line.split(' ')
      const trai = parts.slice(0, giua).join(' ')
      const phai = parts.slice(giua).join(' ')
      setFont(ctx, 900, layout.title.size, PF)
      const wTrai = ctx.measureText(trai).width
      const wPhai = ctx.measureText(phai ? ` ${phai}` : '').width
      const x0 = cx - (wTrai + wPhai) / 2
      ctx.textAlign = 'left'
      ctx.textBaseline = 'top'
      ctx.fillStyle = spec.titleColor
      ctx.fillText(trai, x0, layout.title.y)
      if (phai) {
        ctx.fillStyle = spec.titleSecond
        ctx.fillText(` ${phai}`, x0 + wTrai, layout.title.y)
      }
      return
    }
    veDong(line, layout.title.y + i * layout.title.size * 1.02, layout.title.size, {
      weight: 900,
      size: layout.title.size,
      family: PF,
      color,
      gold: spec.gold,
      spacing: `${-layout.title.size * 0.01}px`,
      hard: spec.hardShadow,
      shadow: spec.glow ? { x: 0, y: 0, blur: spec.glow.blur, color: spec.glow.color } : undefined,
    })
  })

  veHero(ctx, mau, giapImg, cx, layout.hero.y, layout.giap, GIAP_STORY[mau], layout.hero.h, feed, nhan)

  // Nền tối nhiều chi tiết (Hội An): bảng mờ đỡ khối Gửi → lời chúc → chữ ký để chữ luôn đọc được.
  const bang = cauHinhNenMoi(mau)?.bangChu
  if (bang) {
    const top = layout.to.y - 28
    const bot = (layout.from ? layout.from.y + layout.from.h : layout.wish.y + layout.wish.h) + 28
    ctx.save()
    roundRect(ctx, 56, top, layout.w - 112, bot - top, 36)
    ctx.fillStyle = bang.fill
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = bang.vien
    ctx.stroke()
    ctx.restore()
  }

  ;(layout.to.lines ?? [layout.to.text ?? '']).forEach((line, i) => {
    veDong(line, layout.to.y + i * layout.to.size * 1.15, layout.to.size, {
      weight: 700,
      size: layout.to.size,
      family: DS,
      color: spec.toColor,
    })
  })

  setFont(ctx, 500, layout.wish.size, BVP)
  ctx.fillStyle = spec.wishColor
  ctx.textAlign = align === 'center' ? 'center' : 'left'
  ctx.textBaseline = 'top'
  const lineH = layout.wish.size * (mau === 'tem-thu' ? 1.55 : 1.5)
  layout.wish.lines?.forEach((line, i) => {
    const y = layout.wish.y + i * lineH
    const x = align === 'center' ? cx : layout.wish.x
    ctx.fillText(line, x, y)
    if (mau === 'tem-thu') {
      ctx.strokeStyle = '#E4D0B4'
      ctx.lineWidth = 2
      ctx.setLineDash([6, 7])
      ctx.beginPath()
      ctx.moveTo(layout.wish.x, y + layout.wish.size + 6)
      ctx.lineTo(layout.wish.x + layout.wish.w, y + layout.wish.size + 6)
      ctx.stroke()
      ctx.setLineDash([])
    }
  })

  if (mau === 'tem-thu') {
    const lineY = layout.to.y + layout.to.h
    ctx.strokeStyle = '#D9BFA0'
    ctx.lineWidth = 3
    ctx.setLineDash([8, 8])
    ctx.beginPath()
    ctx.moveTo(layout.to.x, lineY)
    ctx.lineTo(layout.to.x + layout.to.w, lineY)
    ctx.stroke()
    ctx.setLineDash([])
    const k = layout.giap / 500
    if (layout.dauBuuDien) {
      veDauBuuDien(ctx, layout.dauBuuDien.x, layout.dauBuuDien.y, layout.dauBuuDien.scale)
    }
    void k
  }

  if (layout.from) {
    ;(layout.from.lines ?? [layout.from.text ?? '']).forEach((line, i) => {
      veDong(line, layout.from!.y + i * layout.from!.size * 1.15, layout.from!.size, {
        weight: 700,
        size: layout.from!.size,
        family: DS,
        color: spec.fromColor,
      })
    })
  }
}

function veTemTheoLayout(
  ctx: Ctx,
  layout: ThiepVeLayout,
  giapImg: HTMLImageElement,
  spec: KhoiChu,
  nhan: MauNhanVe | null,
) {
  const left = layout.eyebrow.x
  setFont(ctx, 600, layout.eyebrow.size, BVP, `${layout.eyebrow.size * 0.3}px`)
  ctx.fillStyle = spec.eyebrowColor
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(layout.eyebrow.text ?? '', left, layout.eyebrow.y)
  ctx.letterSpacing = '0px'

  setFont(ctx, 900, layout.title.size, PF)
  ctx.fillStyle = spec.titleColor
  layout.title.lines?.forEach((line, i) => {
    ctx.fillText(line, left - 6, layout.title.y + i * layout.title.size * 1.02)
  })

  const stampW = layout.hero.w
  const stampH = layout.hero.h
  const stampCx = layout.hero.x + stampW / 2
  const stampCy = layout.hero.y + stampH / 2
  const k = stampW / 600
  ctx.save()
  ctx.translate(stampCx, stampCy)
  ctx.rotate((-3 * Math.PI) / 180)
  veTemRangCua(ctx, -stampW / 2, -stampH / 2, stampW, stampH)
  const pad = 22 * k
  const innerX = -stampW / 2 + pad
  const innerY = -stampH / 2 + pad
  const innerW = stampW - pad * 2
  const innerH = stampH - pad * 2
  const paper = ctx.createLinearGradient(0, innerY, 0, innerY + innerH)
  paper.addColorStop(0, nhan ? nhan.dia[0] : '#FFE7B8')
  paper.addColorStop(1, nhan ? nhan.dia[1] : '#FFC86E')
  ctx.fillStyle = paper
  ctx.fillRect(innerX, innerY, innerW, innerH)

  setFont(ctx, 800, Math.max(20, Math.round(30 * k)), BVP, `${30 * k * 0.08}px`)
  ctx.fillStyle = '#B5170F'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText('VIỆT NAM', innerX + 24 * k, innerY + 22 * k)
  ctx.letterSpacing = '0px'

  const giapVe = Math.min(layout.giap * 0.92, innerW - 16, innerH - 120 * k)
  const giapY = innerY + innerH - 78 * k - giapVe
  veConGiap(ctx, giapImg, -giapVe / 2, giapY, giapVe, {
    blur: 16,
    dy: 14,
    color: 'rgba(120,50,0,0.3)',
  })

  setFont(ctx, 800, Math.max(26, Math.round(40 * k)), BVP, `${40 * k * 0.06}px`)
  ctx.fillStyle = '#B5170F'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'bottom'
  ctx.fillText('TẾT ĐINH MÙI', 0, innerY + innerH - 30 * k)
  ctx.letterSpacing = '0px'
  ctx.restore()

  if (layout.dauBuuDien) {
    veDauBuuDien(ctx, layout.dauBuuDien.x, layout.dauBuuDien.y, layout.dauBuuDien.scale)
  }

  setFont(ctx, 700, layout.to.size, DS)
  ctx.fillStyle = spec.toColor
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  const toLines = layout.to.lines ?? [layout.to.text ?? '']
  toLines.forEach((line, i) => {
    ctx.fillText(line, left, layout.to.y + i * layout.to.size * 1.15)
  })
  const lineY = layout.to.y + layout.to.h + 6
  ctx.strokeStyle = '#D9BFA0'
  ctx.lineWidth = 3
  ctx.setLineDash([8, 8])
  ctx.beginPath()
  ctx.moveTo(left, lineY)
  ctx.lineTo(left + layout.to.w, lineY)
  ctx.stroke()
  ctx.setLineDash([])

  setFont(ctx, 500, layout.wish.size, BVP)
  ctx.fillStyle = spec.wishColor
  const lineH = layout.wish.size * 1.55
  layout.wish.lines?.forEach((line, i) => {
    const y = layout.wish.y + i * lineH
    ctx.fillText(line, left, y)
    ctx.strokeStyle = '#E4D0B4'
    ctx.lineWidth = 2
    ctx.setLineDash([6, 7])
    ctx.beginPath()
    ctx.moveTo(left, y + layout.wish.size + 6)
    ctx.lineTo(left + layout.wish.w, y + layout.wish.size + 6)
    ctx.stroke()
    ctx.setLineDash([])
  })

  if (layout.from) {
    setFont(ctx, 700, layout.from.size, DS)
    ctx.fillStyle = spec.fromColor
    ctx.textAlign = 'right'
    ctx.textBaseline = 'top'
    const fromLines = layout.from.lines ?? [layout.from.text ?? '']
    fromLines.forEach((line, i) => {
      ctx.fillText(line, left + layout.from!.w, layout.from!.y + i * layout.from!.size * 1.15)
    })
  }
}

/** Vẽ thiệp lên canvas đã có sẵn kích thước. */
export async function veThiep(canvas: HTMLCanvasElement, input: ThiepInput): Promise<void> {
  const { w, h } = KICH_THUOC[input.kho]
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Không tạo được canvas 2D')

  const gui = nfc(input.gui)
  const tu = nfc(input.tu)
  const loi = nfc(input.loiChuc)
  const ve1 = nfc(input.ve1 || 'An Khang Thịnh Vượng')
  const ve2 = nfc(input.ve2 || 'Vạn Sự Như Ý')

  await chuanBiFontThiep()
  if (!kiemTraFontThiep()) throw new Error('Font thiệp chưa sẵn sàng')

  const [nenImg, giapImg] = await Promise.all([
    loadImage(urlNenThiep(input.mau, input.kho)),
    loadImage(urlConGiapAnh(input.rigId, poseThiep(input.mau, input.dang))),
  ])

  veNen(ctx, input.mau, input.kho, nenImg, w, h)

  const nhan = input.mauNhan?.length ? mauNhanChoMau(input.mauNhan, input.mau) : null
  const spec = nhan ? apDungMauNhan(khoiTheoMau(input.mau), nhan) : khoiTheoMau(input.mau)
  const feed = input.kho === 'feed'
  const layout = layoutThiepVe(
    {
      mau: input.mau,
      kho: input.kho,
      gui,
      tu,
      loiChuc: loi,
      ve1,
      ve2,
    },
    measureCanvas(ctx),
  )

  if (input.mau === 'tem-thu') {
    veTemTheoLayout(ctx, layout, giapImg, spec, nhan)
  } else {
    veTheoLayout(ctx, layout, input.mau, spec, giapImg, feed, nhan)
  }
  await veChanThiep(ctx, w, spec.footColor, layout.footer.y, cauHinhNenMoi(input.mau)?.nenChan)
}

function veHero(
  ctx: Ctx,
  mau: MauThiepId,
  img: HTMLImageElement,
  cx: number,
  heroY: number,
  giap: number,
  giapGoc: number,
  heroH: number,
  feed: boolean,
  nhan: MauNhanVe | null,
) {
  const k = giap / giapGoc
  const dia = (goc: Array<[number, string]>): Array<[number, string]> =>
    nhan ? goc.map(([t], i) => [t, nhan.dia[Math.min(i, 2)]]) : goc
  const vien = (goc: Array<[number, string]>): Array<[number, string]> =>
    nhan ? goc.map(([d], i) => [d, nhan.vien[Math.min(i, 2)]]) : goc
  const shadow = { blur: 30, dy: 26, color: 'rgba(0,0,0,0.30)' }

  if (mau === 'bao-li-xi') {
    const disc = 540 * k
    const discCy = heroY + 40 * k + disc / 2
    ctx.save()
    ctx.shadowColor = 'rgba(80,0,0,0.45)'
    ctx.shadowBlur = 40
    ctx.shadowOffsetY = 18
    vienNgoai(
      ctx,
      cx,
      discCy,
      disc / 2,
      vien([
        [10 * k, '#E9B23C'],
        [6 * k, '#B7790F'],
        [6 * k, '#F6D27A'],
      ]),
    )
    ctx.restore()
    vongTron(
      ctx,
      cx,
      discCy,
      disc / 2,
      dia([
        [0, '#FFF8E4'],
        [0.55, '#FFE9B8'],
        [1, '#F6CC6E'],
      ]),
    )
    const imgBottom = heroY + heroH + 20 * k
    veConGiap(ctx, img, cx - giap / 2, imgBottom - giap, giap, shadow)
    return
  }

  if (mau === 'cau-doi') {
    const disc = 440 * k
    const discCy = heroY + 40 * k + disc / 2
    vienNgoai(
      ctx,
      cx,
      discCy,
      disc / 2,
      vien([
        [10 * k, '#C8241B'],
        [6 * k, '#FBF1E2'],
        [4 * k, '#C8241B'],
      ]),
    )
    vongTron(
      ctx,
      cx,
      discCy,
      disc / 2,
      dia([
        [0, '#FFF1C2'],
        [0.55, '#FFD978'],
        [1, '#F0B03C'],
      ]),
      0.5,
      0.38,
    )
    const imgBottom = heroY + heroH + 14 * k
    veConGiap(ctx, img, cx - giap / 2, imgBottom - giap, giap, shadow)
    return
  }

  if (mau === 'giao-thua') {
    const disc = 400 * k
    const discCy = heroY + 30 * k + disc / 2
    ctx.save()
    ctx.shadowColor = nhan ? rgba(nhan.quang, 0.45) : 'rgba(255,200,90,0.45)'
    ctx.shadowBlur = 60
    vongTron(
      ctx,
      cx,
      discCy,
      disc / 2,
      dia([
        [0, '#FFF6D8'],
        [0.5, '#FFE19A'],
        [1, '#F2B544'],
      ]),
      0.42,
      0.38,
    )
    ctx.restore()
    ctx.save()
    ctx.shadowColor = nhan ? rgba(nhan.quang, 0.18) : 'rgba(255,170,60,0.18)'
    ctx.shadowBlur = 90
    ctx.beginPath()
    ctx.arc(cx, discCy, disc / 2, 0, Math.PI * 2)
    ctx.fillStyle = nhan ? rgba(nhan.quang, 0.15) : 'rgba(255, 210, 120, 0.15)'
    ctx.fill()
    ctx.restore()
    vongTron(
      ctx,
      cx,
      discCy,
      disc / 2,
      dia([
        [0, '#FFF6D8'],
        [0.5, '#FFE19A'],
        [1, '#F2B544'],
      ]),
      0.42,
      0.38,
    )
    const imgBottom = heroY + heroH + 10 * k
    veConGiap(ctx, img, cx - giap / 2, imgBottom - giap, giap, shadow)
    return
  }

  if (mau === 'kinh-lup') {
    const heroW = 760 * k
    const heroX = cx - heroW / 2
    // Cán gỗ
    ctx.save()
    const hx = heroX + 520 * k + 35 * k
    const hy = heroY + 450 * k
    ctx.translate(hx, hy)
    ctx.rotate((-40 * Math.PI) / 180)
    const wood = ctx.createLinearGradient(-35 * k, 0, 35 * k, 0)
    wood.addColorStop(0, '#8A4B1C')
    wood.addColorStop(0.5, '#C9772F')
    wood.addColorStop(1, '#7A3E14')
    ctx.shadowColor = 'rgba(0,40,90,0.25)'
    ctx.shadowBlur = 20
    ctx.shadowOffsetY = 10
    roundRect(ctx, -35 * k, 0, 70 * k, 250 * k, 35 * k)
    ctx.fillStyle = wood
    ctx.fill()
    ctx.restore()

    const lensR = 290 * k
    const lensCx = heroX + 90 * k + lensR
    const lensCy = heroY + 10 * k + lensR
    ctx.save()
    ctx.shadowColor = 'rgba(0,50,110,0.28)'
    ctx.shadowBlur = 40
    ctx.shadowOffsetY = 22
    ctx.beginPath()
    ctx.arc(lensCx, lensCy, lensR, 0, Math.PI * 2)
    ctx.fillStyle = nhan ? nhan.dia[2] : '#FFD27A'
    ctx.fill()
    ctx.restore()
    vongTron(
      ctx,
      lensCx,
      lensCy,
      lensR,
      dia([
        [0, '#FFF6DC'],
        [0.6, '#FFE7AE'],
        [1, '#FFD27A'],
      ]),
      0.4,
      0.35,
    )
    // Viền trong vàng
    const inset = vien([
      [26 * k, '#F2B530'],
      [6 * k, '#C98A12'],
      [4 * k, '#FFE27A'],
    ])
    let rr = lensR
    for (const [day, mauVien] of inset) {
      ctx.beginPath()
      ctx.arc(lensCx, lensCy, rr - day / 2, 0, Math.PI * 2)
      ctx.strokeStyle = mauVien
      ctx.lineWidth = day
      ctx.stroke()
      rr -= day
    }
    // Vệt sáng
    ctx.save()
    ctx.translate(heroX + 150 * k + 90 * k, heroY + 60 * k + 45 * k)
    ctx.rotate((-30 * Math.PI) / 180)
    ctx.filter = 'blur(6px)'
    ctx.beginPath()
    ctx.ellipse(0, 0, 90 * k, 45 * k, 0, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.7)'
    ctx.fill()
    ctx.restore()
    ctx.filter = 'none'

    const imgLeft = heroX + 380 * k - giap / 2
    const imgBottom = heroY + heroH - 80 * k
    veConGiap(ctx, img, imgLeft, imgBottom - giap, giap, {
      blur: 18,
      dy: 16,
      color: 'rgba(0,0,0,0.25)',
    })
    void feed
    return
  }

  const moi = cauHinhNenMoi(mau)
  if (moi) {
    // Đĩa đỡ con giáp: giữ con giáp nổi rõ trên mọi nền, màu đĩa theo bảng màu nhấn nếu có.
    const disc = 500 * k
    const discCy = heroY + 20 * k + disc / 2
    const quang = nhan ? nhan.quang : moi.quang
    if (moi.vangQuang) {
      ctx.save()
      ctx.shadowColor = nhan ? rgba(nhan.quang, 0.5) : moi.vangQuang.color
      ctx.shadowBlur = moi.vangQuang.blur
      ctx.beginPath()
      ctx.arc(cx, discCy, disc / 2, 0, Math.PI * 2)
      ctx.fillStyle = quang ? rgba(quang, 0.2) : 'rgba(255,210,120,0.2)'
      ctx.fill()
      ctx.restore()
    }
    ctx.save()
    ctx.shadowColor = 'rgba(0,0,0,0.28)'
    ctx.shadowBlur = 36
    ctx.shadowOffsetY = 16
    vienNgoai(
      ctx,
      cx,
      discCy,
      disc / 2,
      vien(moi.vien.map(([d, c]) => [d * k, c] as [number, string])),
    )
    ctx.restore()
    vongTron(
      ctx,
      cx,
      discCy,
      disc / 2,
      dia(moi.dia as Array<[number, string]>),
      0.45,
      0.4,
    )
    const imgBottom = heroY + heroH - 40 * k
    veConGiap(ctx, img, cx - giap / 2, imgBottom - giap, giap, shadow)
    return
  }

  // troi-xanh-mai-vang
  const sun = 500 * k
  const sunCy = heroY + 20 * k + sun / 2
  ctx.beginPath()
  ctx.arc(cx, sunCy, sun / 2 + 44 * k, 0, Math.PI * 2)
  ctx.fillStyle = nhan ? rgba(nhan.quang, 0.18) : 'rgba(255,222,100,0.18)'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(cx, sunCy, sun / 2 + 20 * k, 0, Math.PI * 2)
  ctx.fillStyle = nhan ? rgba(nhan.quang, 0.35) : 'rgba(255,222,100,0.35)'
  ctx.fill()
  vongTron(
    ctx,
    cx,
    sunCy,
    sun / 2,
    dia([
      [0, '#FFF3B0'],
      [0.55, '#FFD84D'],
      [1, '#FFB531'],
    ]),
    0.45,
    0.4,
  )
  const imgBottom = heroY + heroH - 40 * k
  veConGiap(ctx, img, cx - giap / 2, imgBottom - giap, giap, shadow)
  const cloudW = 700 * k
  const cloudH = 150 * k
  veMay(ctx, cx - cloudW / 2, heroY + heroH - cloudH, cloudW, cloudH)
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
