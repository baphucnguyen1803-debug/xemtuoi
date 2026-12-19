import { poseThiep, urlConGiapAnh, urlNenThiep } from '../lib/con-giap-anh'
import { assetUrl, tenMienTrenThiep } from '../lib/duong-dan'
import { KICH_THUOC, type KhoThiep, type MauThiepId, type ThiepInput } from './types'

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

/** Chữ bắt đầu dưới phần trang trí nền, khổ story 1080×1920. */
export const TOP_SAFE_STORY: Record<MauThiepId, number> = {
  'bao-li-xi': 185,
  'cau-doi': 330,
  'giao-thua': 478,
  'kinh-lup': 322,
  'tem-thu': 230,
  'troi-xanh-mai-vang': 330,
}

const GIAP_STORY: Record<MauThiepId, number> = {
  'bao-li-xi': 600,
  'cau-doi': 500,
  'giao-thua': 450,
  'kinh-lup': 520,
  'tem-thu': 500,
  'troi-xanh-mai-vang': 560,
}

const GIAP_FEED = 360
const GIAP_MIN_STORY = 380
const GIAP_MIN_FEED = 260
const TITLE_MIN = 100
const WISH_MIN = 36
const FOOT_BOTTOM = 54
const FOOT_H = 76
const CHU_KY_CACH_DAY = 40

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
  if (kho === 'feed' && (mau === 'bao-li-xi' || mau === 'tem-thu')) drawStretch(ctx, img, w, h)
  else drawCover(ctx, img, w, h)
}

function topSafe(mau: MauThiepId, kho: KhoThiep, h: number): number {
  const story = TOP_SAFE_STORY[mau]
  if (kho === 'story') return story
  return Math.round((story * h) / 1920)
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

function wrapLines(ctx: Ctx, text: string, maxW: number): string[] {
  const words = nfc(text).trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  const lines: string[] = []
  let cur = words[0]
  for (let i = 1; i < words.length; i++) {
    const thu = `${cur} ${words[i]}`
    if (ctx.measureText(thu).width <= maxW) cur = thu
    else {
      lines.push(cur)
      cur = words[i]
    }
  }
  lines.push(cur)
  return lines
}

function fitSize(
  ctx: Ctx,
  text: string,
  weight: number,
  family: string,
  size: number,
  maxW: number,
  min: number,
): number {
  let s = size
  while (s > min) {
    setFont(ctx, weight, s, family)
    if (ctx.measureText(text).width <= maxW) return s
    s -= 2
  }
  return min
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

function dayChanThiep(mau: MauThiepId): number {
  // Tem thư: chừa mép răng cưa dưới cùng.
  return mau === 'tem-thu' ? 96 : FOOT_BOTTOM
}

async function veChanThiep(ctx: Ctx, w: number, h: number, mauChu: string, mau: MauThiepId) {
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
  const boxY = h - dayChanThiep(mau) - boxH
  const midY = boxY + boxH / 2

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
  const fontPx = Math.max(28, Math.round((40 * w) / 150))
  setFont(ctx, 900, fontPx, PF)
  ctx.fillStyle = '#FFD86B'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const pad = Math.round((40 * h) / 880)
  const innerTop = y + pad
  const innerH = h - pad * 2
  words.forEach((word, i) => {
    const cy = innerTop + ((i + 0.5) * innerH) / words.length
    let size = fontPx
    while (size > 22) {
      setFont(ctx, 900, size, PF)
      if (ctx.measureText(word).width <= w - 16) break
      size -= 1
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

type ChuKichThuoc = {
  eyebrow: number
  title: number
  to: number
  wish: number
  from: number
  giap: number
}

type KhoiChu = {
  eyebrow: string
  eyebrowColor: string
  titleLines: string[]
  titleColor: string
  titleSecond?: string
  gold: boolean
  hardShadow?: { dy: number; color: string }
  glow?: { blur: number; color: string }
  toColor: string
  wishMax: number
  fromColor: string
  footColor: string
  wishColor: string
}

function khoiTheoMau(mau: MauThiepId): KhoiChu {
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

function kichThuocGoc(mau: MauThiepId, kho: KhoThiep): ChuKichThuoc {
  const feed = kho === 'feed'
  const title: Record<MauThiepId, number> = {
    'bao-li-xi': 140,
    'cau-doi': 108,
    'giao-thua': 112,
    'kinh-lup': 120,
    'tem-thu': 128,
    'troi-xanh-mai-vang': 124,
  }
  const eyebrow = mau === 'cau-doi' ? 28 : mau === 'tem-thu' ? 30 : 32
  const to = mau === 'bao-li-xi' ? 112 : mau === 'cau-doi' ? 100 : mau === 'tem-thu' ? 96 : 104
  const wish = mau === 'bao-li-xi' ? 44 : mau === 'cau-doi' || mau === 'tem-thu' ? 40 : 42
  return {
    eyebrow: feed ? Math.max(22, Math.round(eyebrow * 0.86)) : eyebrow,
    title: feed ? Math.max(TITLE_MIN, Math.round(title[mau] * 0.82)) : title[mau],
    to: feed ? Math.round(to * 0.78) : to,
    wish: feed ? Math.max(WISH_MIN, Math.round(wish * 0.9)) : wish,
    from: feed ? 54 : 70,
    giap: feed ? GIAP_FEED : GIAP_STORY[mau],
  }
}

function gioiHanDuoi(h: number, mau: MauThiepId): number {
  // Chữ ký phải cách đáy ≥ 40px và nằm trên chân thiệp.
  const trenChan = h - dayChanThiep(mau) - FOOT_H - 20
  return Math.min(h - CHU_KY_CACH_DAY, trenChan)
}

function doCaoHero(mau: MauThiepId, giap: number): number {
  const k = giap / GIAP_STORY[mau]
  switch (mau) {
    case 'bao-li-xi':
      return Math.round(600 * k)
    case 'cau-doi':
      return Math.round(500 * k)
    case 'giao-thua':
      return Math.round(440 * k)
    case 'kinh-lup':
      return Math.round(610 * k)
    case 'tem-thu':
      return Math.round(700 * (giap / 500))
    default:
      return Math.round(580 * k)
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
    loadImage(urlNenThiep(input.mau)),
    loadImage(urlConGiapAnh(input.rigId, poseThiep(input.mau))),
  ])

  veNen(ctx, input.mau, input.kho, nenImg, w, h)

  const spec = khoiTheoMau(input.mau)
  const size = kichThuocGoc(input.mau, input.kho)
  const feed = input.kho === 'feed'
  const titleLines = feed ? [spec.titleLines.join(' ')] : spec.titleLines
  const titleMaxW =
    input.mau === 'cau-doi'
      ? feed
        ? 760
        : 640
      : input.mau === 'tem-thu'
        ? w - 240
        : input.mau === 'bao-li-xi'
          ? 860
          : w - 160
  const y0 = topSafe(input.mau, input.kho, h)
  const day = gioiHanDuoi(h, input.mau)
  const canGiua = input.mau !== 'tem-thu'
  const contentW = input.mau === 'cau-doi' ? (feed ? 740 : 640) : w - 160
  const giapMin = feed ? GIAP_MIN_FEED : GIAP_MIN_STORY

  const doCao = () => {
    const titleH = titleLines.length * size.title * 1.02
    const heroH = doCaoHero(input.mau, size.giap)
    setFont(ctx, 500, size.wish, BVP)
    const wishLines = wrapLines(ctx, loi, Math.min(spec.wishMax, contentW))
    const wishH = wishLines.length * size.wish * (input.mau === 'tem-thu' ? 1.55 : 1.5)
    const eyebrowH = size.eyebrow
    const gapTitle = feed ? 12 : input.mau === 'bao-li-xi' ? 22 : 18
    const gapHero = feed ? 10 : 16
    const gapTo = feed ? 16 : 34
    const gapWish = feed ? 8 : 12
    const gapFrom = feed ? 12 : 22
    const toH = size.to * 1.15
    const fromH = size.from
    let total =
      eyebrowH +
      gapTitle +
      titleH +
      gapHero +
      heroH +
      gapTo +
      toH +
      gapWish +
      wishH +
      gapFrom +
      fromH
    if (input.mau === 'tem-thu') {
      // Tem nằm giữa tiêu đề và khối chữ; khối chữ căn trái phía dưới tem.
      total = eyebrowH + 22 + titleH + 24 + heroH + 28 + toH + 18 + wishH + 16 + fromH
    }
    return { total, wishLines, titleH, heroH, gapTitle, gapHero, gapTo, gapWish, gapFrom }
  }

  const vuaTieuDe = () => {
    const longest = titleLines.reduce((a, b) => (a.length >= b.length ? a : b))
    size.title = fitSize(ctx, longest, 900, PF, size.title, titleMaxW, 64)
  }
  vuaTieuDe()

  let layout = doCao()
  const tran = () => y0 + layout.total > day

  while (tran() && size.giap > giapMin) {
    size.giap = Math.max(giapMin, size.giap - 16)
    layout = doCao()
  }
  while (tran() && size.title > TITLE_MIN) {
    size.title = Math.max(TITLE_MIN, size.title - 4)
    vuaTieuDe()
    layout = doCao()
  }
  while (tran() && size.wish > WISH_MIN) {
    size.wish = Math.max(WISH_MIN, size.wish - 2)
    layout = doCao()
  }

  if (input.mau === 'cau-doi') {
    const lienW = feed ? 118 : 150
    const lienH = feed ? Math.round(880 * (h / 1920)) : 880
    const lienY = feed ? Math.round(480 * (h / 1920)) : 480
    veLien(ctx, ve1, feed ? 28 : 40, lienY, lienW, lienH)
    veLien(ctx, ve2, w - (feed ? 28 : 40) - lienW, lienY, lienW, lienH)
  }

  let y = y0
  const cx = w / 2

  if (input.mau === 'tem-thu') {
    await veTemThu(ctx, {
      w,
      h,
      y0,
      day,
      size,
      titleLines,
      gui,
      tu,
      loi,
      giapImg,
      spec,
      feed,
    })
    await veChanThiep(ctx, w, h, spec.footColor, input.mau)
    return
  }

  const eyebrow = spec.eyebrow.toLocaleUpperCase('vi')
  veChuGiua(ctx, eyebrow, cx, y, {
    weight: 600,
    size: size.eyebrow,
    family: BVP,
    color: spec.eyebrowColor,
    spacing: `${size.eyebrow * 0.3}px`,
  })
  y += size.eyebrow + layout.gapTitle

  titleLines.forEach((line, i) => {
    if (feed && spec.titleSecond) {
      // Dòng một khổ feed: nửa đầu màu chính, nửa sau màu nhấn.
      const giua = spec.titleLines[0].split(' ').length
      const parts = line.split(' ')
      const trai = parts.slice(0, giua).join(' ')
      const phai = parts.slice(giua).join(' ')
      setFont(ctx, 900, size.title, PF, `${-size.title * 0.01}px`)
      const wTrai = ctx.measureText(trai).width
      const wPhai = ctx.measureText(phai ? ` ${phai}` : '').width
      const x0 = cx - (wTrai + wPhai) / 2
      ctx.textAlign = 'left'
      ctx.textBaseline = 'top'
      ctx.fillStyle = spec.titleColor
      ctx.fillText(trai, x0, y)
      if (phai) {
        ctx.fillStyle = spec.titleSecond
        ctx.fillText(` ${phai}`, x0 + wTrai, y)
      }
      ctx.letterSpacing = '0px'
    } else {
      const color = i === 1 && spec.titleSecond ? spec.titleSecond : spec.titleColor
      veChuGiua(ctx, line, cx, y, {
        weight: 900,
        size: size.title,
        family: PF,
        color,
        gold: spec.gold,
        spacing: `${-size.title * 0.01}px`,
        hard: spec.hardShadow,
        shadow: spec.glow ? { x: 0, y: 0, blur: spec.glow.blur, color: spec.glow.color } : undefined,
      })
    }
    y += size.title * 1.02
  })
  y += layout.gapHero

  const heroH = layout.heroH
  veHero(ctx, input.mau, giapImg, cx, y, size.giap, GIAP_STORY[input.mau], heroH, feed)
  y += heroH + layout.gapTo

  const toText = nfc(`Gửi ${gui}`.trim())
  const toSize = fitSize(ctx, toText, 700, DS, size.to, contentW, feed ? 48 : 56)
  veChuGiua(ctx, toText, cx, y, {
    weight: 700,
    size: toSize,
    family: DS,
    color: spec.toColor,
  })
  y += toSize * 1.15 + layout.gapWish

  setFont(ctx, 500, size.wish, BVP)
  ctx.fillStyle = spec.wishColor
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  const wishLines = wrapLines(ctx, loi, Math.min(spec.wishMax, contentW))
  const lineH = size.wish * 1.5
  for (const line of wishLines) {
    ctx.fillText(line, cx, y)
    y += lineH
  }
  y += layout.gapFrom

  if (tu) {
    const fromText = nfc(`— ${tu}`)
    const fromSize = fitSize(ctx, fromText, 700, DS, size.from, contentW, 40)
    // Giữ chữ ký cách đáy ít nhất 40px.
    if (y + fromSize > h - CHU_KY_CACH_DAY) y = h - CHU_KY_CACH_DAY - fromSize
    veChuGiua(ctx, fromText, cx, y, {
      weight: 700,
      size: fromSize,
      family: DS,
      color: spec.fromColor,
    })
  }

  void canGiua
  await veChanThiep(ctx, w, h, spec.footColor, input.mau)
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
) {
  const k = giap / giapGoc
  const shadow = { blur: 30, dy: 26, color: 'rgba(0,0,0,0.30)' }

  if (mau === 'bao-li-xi') {
    const disc = 540 * k
    const discCy = heroY + 40 * k + disc / 2
    ctx.save()
    ctx.shadowColor = 'rgba(80,0,0,0.45)'
    ctx.shadowBlur = 40
    ctx.shadowOffsetY = 18
    vienNgoai(ctx, cx, discCy, disc / 2, [
      [10 * k, '#E9B23C'],
      [6 * k, '#B7790F'],
      [6 * k, '#F6D27A'],
    ])
    ctx.restore()
    vongTron(ctx, cx, discCy, disc / 2, [
      [0, '#FFF8E4'],
      [0.55, '#FFE9B8'],
      [1, '#F6CC6E'],
    ])
    const imgBottom = heroY + heroH + 20 * k
    veConGiap(ctx, img, cx - giap / 2, imgBottom - giap, giap, shadow)
    return
  }

  if (mau === 'cau-doi') {
    const disc = 440 * k
    const discCy = heroY + 40 * k + disc / 2
    vienNgoai(ctx, cx, discCy, disc / 2, [
      [10 * k, '#C8241B'],
      [6 * k, '#FBF1E2'],
      [4 * k, '#C8241B'],
    ])
    vongTron(
      ctx,
      cx,
      discCy,
      disc / 2,
      [
        [0, '#FFF1C2'],
        [0.55, '#FFD978'],
        [1, '#F0B03C'],
      ],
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
    ctx.shadowColor = 'rgba(255,200,90,0.45)'
    ctx.shadowBlur = 60
    vongTron(
      ctx,
      cx,
      discCy,
      disc / 2,
      [
        [0, '#FFF6D8'],
        [0.5, '#FFE19A'],
        [1, '#F2B544'],
      ],
      0.42,
      0.38,
    )
    ctx.restore()
    ctx.save()
    ctx.shadowColor = 'rgba(255,170,60,0.18)'
    ctx.shadowBlur = 90
    ctx.beginPath()
    ctx.arc(cx, discCy, disc / 2, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255, 210, 120, 0.15)'
    ctx.fill()
    ctx.restore()
    vongTron(
      ctx,
      cx,
      discCy,
      disc / 2,
      [
        [0, '#FFF6D8'],
        [0.5, '#FFE19A'],
        [1, '#F2B544'],
      ],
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
    ctx.fillStyle = '#FFD27A'
    ctx.fill()
    ctx.restore()
    vongTron(
      ctx,
      lensCx,
      lensCy,
      lensR,
      [
        [0, '#FFF6DC'],
        [0.6, '#FFE7AE'],
        [1, '#FFD27A'],
      ],
      0.4,
      0.35,
    )
    // Viền trong vàng
    const inset: Array<[number, string]> = [
      [26 * k, '#F2B530'],
      [6 * k, '#C98A12'],
      [4 * k, '#FFE27A'],
    ]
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

  // troi-xanh-mai-vang
  const sun = 500 * k
  const sunCy = heroY + 20 * k + sun / 2
  ctx.beginPath()
  ctx.arc(cx, sunCy, sun / 2 + 44 * k, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,222,100,0.18)'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(cx, sunCy, sun / 2 + 20 * k, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,222,100,0.35)'
  ctx.fill()
  vongTron(
    ctx,
    cx,
    sunCy,
    sun / 2,
    [
      [0, '#FFF3B0'],
      [0.55, '#FFD84D'],
      [1, '#FFB531'],
    ],
    0.45,
    0.4,
  )
  const imgBottom = heroY + heroH - 40 * k
  veConGiap(ctx, img, cx - giap / 2, imgBottom - giap, giap, shadow)
  const cloudW = 700 * k
  const cloudH = 150 * k
  veMay(ctx, cx - cloudW / 2, heroY + heroH - cloudH, cloudW, cloudH)
}

async function veTemThu(
  ctx: Ctx,
  p: {
    w: number
    h: number
    y0: number
    day: number
    size: ChuKichThuoc
    titleLines: string[]
    gui: string
    tu: string
    loi: string
    giapImg: HTMLImageElement
    spec: KhoiChu
    feed: boolean
  },
) {
  const { w, size, feed } = p
  const left = feed ? 90 : 110
  let y = p.y0

  setFont(ctx, 600, size.eyebrow, BVP, `${size.eyebrow * 0.3}px`)
  ctx.fillStyle = p.spec.eyebrowColor
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(p.spec.eyebrow, left, y)
  ctx.letterSpacing = '0px'
  y += size.eyebrow + (feed ? 14 : 22)

  setFont(ctx, 900, size.title, PF)
  ctx.fillStyle = p.spec.titleColor
  for (const line of p.titleLines) {
    ctx.fillText(line, left - 6, y)
    y += size.title * 1.02
  }

  const k = size.giap / 500
  const stampW = Math.round(600 * k)
  const stampH = Math.round(700 * k)
  const stampTop = y + (feed ? 16 : 28)
  const stampCx = w / 2
  const stampCy = stampTop + stampH / 2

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
  paper.addColorStop(0, '#FFE7B8')
  paper.addColorStop(1, '#FFC86E')
  ctx.fillStyle = paper
  ctx.fillRect(innerX, innerY, innerW, innerH)

  setFont(ctx, 800, Math.max(20, Math.round(30 * k)), BVP, `${30 * k * 0.08}px`)
  ctx.fillStyle = '#B5170F'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText('VIỆT NAM', innerX + 24 * k, innerY + 22 * k)
  ctx.letterSpacing = '0px'

  const glowR = 210 * k
  const glow = ctx.createRadialGradient(0, stampH / 2 - 120 * k - glowR, 10, 0, innerY + innerH - 120 * k, glowR)
  glow.addColorStop(0, '#FFF6E0')
  glow.addColorStop(0.7, 'rgba(255,246,224,0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(0, innerY + innerH - 120 * k - size.giap * 0.15, glowR, 0, Math.PI * 2)
  ctx.fill()

  // Chân con giáp nằm trên dòng "TẾT ĐINH MÙI", không bị cắt mép tem.
  const giapY = innerY + innerH - 78 * k - size.giap * 0.92
  const giapVe = size.giap * 0.92
  veConGiap(ctx, p.giapImg, -giapVe / 2, giapY, giapVe, {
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

  const markScale = feed ? 0.72 : 1
  veDauBuuDien(ctx, feed ? 700 : 640, stampTop - 40 * markScale, markScale)

  y = stampTop + stampH + (feed ? 18 : 36)
  const right = w - left
  const toText = nfc(`Gửi ${p.gui},`)
  const toSize = fitSize(ctx, toText, 700, DS, size.to, right - left, feed ? 48 : 56)
  setFont(ctx, 700, toSize, DS)
  ctx.fillStyle = p.spec.toColor
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(toText, left, y)
  y += toSize * 1.1 + 6
  ctx.strokeStyle = '#D9BFA0'
  ctx.lineWidth = 3
  ctx.setLineDash([8, 8])
  ctx.beginPath()
  ctx.moveTo(left, y)
  ctx.lineTo(right, y)
  ctx.stroke()
  ctx.setLineDash([])
  y += feed ? 12 : 18

  const wishMax = right - left
  // Chừa chỗ chữ ký và chân thiệp.
  const fromReserve = p.tu ? size.from + 28 : 8
  const wishBottom = Math.min(p.day, p.h - CHU_KY_CACH_DAY) - fromReserve
  setFont(ctx, 500, size.wish, BVP)
  let wishLines = wrapLines(ctx, p.loi, wishMax)
  let lineH = size.wish * 1.55
  while (y + wishLines.length * lineH > wishBottom && size.wish > WISH_MIN) {
    size.wish -= 2
    setFont(ctx, 500, size.wish, BVP)
    wishLines = wrapLines(ctx, p.loi, wishMax)
    lineH = size.wish * 1.55
  }
  ctx.fillStyle = p.spec.wishColor
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  // Dòng kẻ gạch dưới mỗi dòng lời chúc.
  for (const line of wishLines) {
    ctx.fillText(line, left, y)
    const lineY = y + size.wish + 6
    ctx.strokeStyle = '#E4D0B4'
    ctx.lineWidth = 2
    ctx.setLineDash([6, 7])
    ctx.beginPath()
    ctx.moveTo(left, lineY)
    ctx.lineTo(right, lineY)
    ctx.stroke()
    ctx.setLineDash([])
    y += lineH
  }

  if (p.tu) {
    y += feed ? 8 : 16
    const fromText = nfc(`— ${p.tu}`)
    const fromSize = fitSize(ctx, fromText, 700, DS, size.from, wishMax, 40)
    if (y + fromSize > p.h - CHU_KY_CACH_DAY) y = p.h - CHU_KY_CACH_DAY - fromSize
    setFont(ctx, 700, fromSize, DS)
    ctx.fillStyle = p.spec.fromColor
    ctx.textAlign = 'right'
    ctx.textBaseline = 'top'
    ctx.fillText(fromText, right, y)
  }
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
