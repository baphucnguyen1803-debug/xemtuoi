/** Vẽ sticker (PNG nền trong) và ảnh thẻ lộc (JPEG). Màu lấy từ bảng màu kênh. */
import { assetUrl } from '../lib/duong-dan'
import type { ConGiapPose } from '../lib/con-giap-anh'
import type { RigId } from '../lib/rig'

type Ctx = CanvasRenderingContext2D
const BVP = '"Be Vietnam Pro"'
const NAVY = '#1F3A68'
const CAM = '#F5A332'
const DO = '#E5483B'
const KEM = '#FFF8EE'
const KEM_DAM = '#FCE8CC'

export const STICKER_CANH = 1024
export const LOC_W = 1080
export const LOC_H = 1350

export function urlSticker(id: RigId, dang: ConGiapPose): string {
  return assetUrl(`sticker/${id}_${dang}.webp`)
}

function taiAnh(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, loi) => {
    const i = new Image()
    i.onload = () => ok(i)
    i.onerror = () => loi(new Error('Không tải được hình. Bạn kiểm tra mạng rồi thử lại nhé.'))
    i.src = src
  })
}

function hop(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  // Không dùng ctx.roundRect: iPhone iOS 15 trở xuống chưa có.
  c.beginPath()
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
}

function coChu(c: Ctx, chu: string, dam: number, co: number, rong: number): number {
  c.font = `${dam} ${co}px ${BVP}`
  while (co > 30 && c.measureText(chu).width > rong) c.font = `${dam} ${(co -= 2)}px ${BVP}`
  return co
}

function bangMoi(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  return [cv, cv.getContext('2d')!]
}

/** Sticker 1024×1024 nền trong: con giáp có logo, câu ở dưới, viền trắng dày. chu rỗng = không chữ. */
export async function veSticker(canvas: HTMLCanvasElement, o: { rigId: RigId; dang: ConGiapPose; chu: string }) {
  const S = STICKER_CANH
  const [hinh] = await Promise.all([
    taiAnh(urlSticker(o.rigId, o.dang)),
    document.fonts.load(`900 100px ${BVP}`, o.chu || 'a'),
  ])
  const [lop, c] = bangMoi(S, S)
  const k = o.chu ? 1 : 1.08
  const w = 880 * k
  const h = 790 * k
  c.drawImage(hinh, (S - w) / 2, o.chu ? 34 : (S - h) / 2, w, h)
  if (o.chu) {
    coChu(c, o.chu, 900, 152, S - 130)
    c.textAlign = 'center'
    c.lineJoin = 'round'
    c.lineWidth = 32
    c.strokeStyle = NAVY
    c.translate(S / 2, S - 88)
    c.rotate(-0.045)
    c.strokeText(o.chu, 0, 0)
    c.fillStyle = '#FFFFFF'
    c.fillText(o.chu, 0, 0)
  }
  // Viền trắng: in bóng của cả hình ra 48 hướng rồi tô trắng
  const [vien, v] = bangMoi(S, S)
  for (let i = 0; i < 48; i++) {
    const g = (i / 48) * Math.PI * 2
    v.drawImage(lop, Math.cos(g) * 18, Math.sin(g) * 18)
  }
  v.globalCompositeOperation = 'source-in'
  v.fillStyle = '#FFFFFF'
  v.fillRect(0, 0, S, S)

  canvas.width = S
  canvas.height = S
  const d = canvas.getContext('2d')!
  d.shadowColor = 'rgba(0,0,0,0.28)'
  d.shadowBlur = 12
  d.shadowOffsetY = 5
  d.drawImage(vien, 0, 0)
  d.shadowColor = 'transparent'
  d.drawImage(lop, 0, 0)
}

function xuongDong(c: Ctx, chu: string, rong: number): string[] {
  const tu = chu.split(' ')
  if (c.measureText(chu).width <= rong) return [chu]
  // Hai dòng cân nhau, không rơi chữ lẻ
  let tot = [chu]
  let hon = Infinity
  for (let i = 1; i < tu.length; i++) {
    const hai = [tu.slice(0, i).join(' '), tu.slice(i).join(' ')]
    const m = Math.max(...hai.map((t) => c.measureText(t).width))
    if (m < hon) [hon, tot] = [m, hai]
  }
  return tot
}

/** Thẻ lộc 1080×1350: nền đỏ tia sáng, thẻ kem, con giáp cầm lì xì, câu lộc, chân ảnh logo + lời theo dõi. */
export async function veLoc(canvas: HTMLCanvasElement, o: { rigId: RigId; ten: string; cau: string }) {
  const mau = `${o.ten} ${o.cau} Lộc Tết Đinh Mùi 2027 Theo dõi Lều báo Happy`
  const [hinh, logo] = await Promise.all([
    taiAnh(urlSticker(o.rigId, 'li_xi')),
    taiAnh(assetUrl('images/logo/logo-leu-bao-happy.svg')),
    ...[500, 700, 900].map((w) => document.fonts.load(`${w} 40px ${BVP}`, mau)),
  ] as [Promise<HTMLImageElement>, Promise<HTMLImageElement>, ...Promise<unknown>[]])
  const W = LOC_W
  const H = LOC_H
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')!
  c.fillStyle = DO
  c.fillRect(0, 0, W, H)
  // Tia sáng
  c.save()
  c.translate(W / 2, 470)
  c.fillStyle = 'rgba(245,163,50,0.28)'
  for (let i = 0; i < 18; i++) {
    c.rotate((Math.PI * 2) / 18)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(-95, -1300)
    c.lineTo(95, -1300)
    c.fill()
  }
  c.restore()
  c.beginPath()
  c.arc(W / 2, 470, 330, 0, Math.PI * 2)
  c.fillStyle = CAM
  c.fill()
  c.beginPath()
  c.arc(W / 2, 470, 306, 0, Math.PI * 2)
  c.fillStyle = KEM_DAM
  c.fill()

  c.textAlign = 'center'
  c.fillStyle = KEM
  c.font = `700 40px ${BVP}`
  c.fillText('Lộc Tết Đinh Mùi 2027', W / 2, 92)

  // Thẻ kem
  c.save()
  c.shadowColor = 'rgba(31,58,104,0.35)'
  c.shadowBlur = 30
  c.shadowOffsetY = 10
  hop(c, 60, 770, W - 120, 520, 44)
  c.fillStyle = KEM
  c.fill()
  c.restore()
  hop(c, 78, 788, W - 156, 484, 32)
  c.lineWidth = 5
  c.strokeStyle = CAM
  c.stroke()

  c.drawImage(hinh, W / 2 - 390, 124, 780, 700)

  c.fillStyle = NAVY
  coChu(c, o.ten, 900, 104, W - 220)
  c.fillText(o.ten, W / 2, 938)
  c.font = `500 52px ${BVP}`
  const dong = xuongDong(c, o.cau, W - 220)
  dong.forEach((t, i) => c.fillText(t, W / 2, (dong.length > 1 ? 1024 : 1058) + i * 70))

  // Chân ảnh: logo + lời theo dõi
  const lw = 150
  const lh = (lw * 365) / 1011
  c.font = `700 32px ${BVP}`
  const loi = 'Theo dõi Lều báo Happy'
  const rong = lw + 26 + c.measureText(loi).width
  const x = (W - rong) / 2
  c.drawImage(logo, x, 1196 - lh / 2, lw, lh)
  c.textAlign = 'left'
  c.fillText(loi, x + lw + 26, 1207)
}
