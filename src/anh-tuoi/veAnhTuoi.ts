/** Vẽ "Ảnh hồ sơ tuổi 2027" 1080×1920 lên canvas. Màu nền theo mệnh của người xem. */
import { urlConGiapAnh } from '../lib/con-giap-anh'
import { assetUrl } from '../lib/duong-dan'
import { canVienXam, hexMau } from '../lib/mau-swatch'
import type { NguHanh } from '../lib/menh-mau'
import type { AnhTuoiDuLieu, MucAnh } from './du-lieu-anh-tuoi'

export const ANH_TUOI_W = 1080
export const ANH_TUOI_H = 1920
export const TEN_TOI_DA = 30

const BVP = '"Be Vietnam Pro"'
const PF = '"Playfair Display"'
const NAVY = '#1F3A68'
const MO = '#5B6785'
const KEM = '#FFF7E8'
type Ctx = CanvasRenderingContext2D

const NEN: Record<NguHanh, { tren: string; duoi: string; dia: string }> = {
  kim: { tren: '#596070', duoi: '#262B36', dia: '#8D95A5' },
  moc: { tren: '#1F7A4C', duoi: '#0C3B25', dia: '#3FA56F' },
  thuy: { tren: '#2459B0', duoi: '#0C2350', dia: '#4C86DB' },
  hoa: { tren: '#C62A1D', duoi: '#76110B', dia: '#E9604F' },
  tho: { tren: '#A2692A', duoi: '#52300F', dia: '#CC9248' },
}
const HANH_TEN: Record<NguHanh, string> = { kim: 'Kim', moc: 'Mộc', thuy: 'Thuỷ', hoa: 'Hoả', tho: 'Thổ' }
const NHAN: Record<MucAnh, { chu: string; mau: string; nen: string }> = {
  tot: { chu: 'Tốt', mau: '#17693A', nen: '#D9F2E1' },
  trung_binh: { chu: 'Trung bình', mau: '#8A4F00', nen: '#FFE7BD' },
  luu_y: { chu: 'Nên lưu ý', mau: '#A8231A', nen: '#FCDDD8' },
}

function taiAnh(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, loi) => {
    const i = new Image()
    i.onload = () => ok(i)
    i.onerror = () => loi(new Error('Không tải được hình. Bạn kiểm tra mạng rồi thử lại nhé.'))
    i.src = src
  })
}
function font(ctx: Ctx, w: number, s: number, f = BVP, sp = 0) {
  ctx.font = `${w} ${s}px ${f}`
  ctx.letterSpacing = `${sp}px`
}
function hop(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  // Không dùng ctx.roundRect: iPhone iOS 15 trở xuống chưa có.
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}
/** Chữ một dòng, tự co cho vừa `rong` nhưng không nhỏ hơn `min`. */
function chu(ctx: Ctx, t: string, x: number, y: number, o: { w: number; s: number; f?: string; mau: string | CanvasGradient; rong?: number; min?: number; can?: CanvasTextAlign; sp?: number }) {
  let s = o.s
  font(ctx, o.w, s, o.f, o.sp)
  while (o.rong && s > (o.min ?? 22) && ctx.measureText(t).width > o.rong) font(ctx, o.w, --s, o.f, o.sp)
  ctx.textAlign = o.can ?? 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = o.mau
  ctx.fillText(t, x, y)
  ctx.letterSpacing = '0px'
  return s
}
function xuongDong(ctx: Ctx, t: string, rong: number): string[] {
  const ra: string[] = []
  let d = ''
  for (const tu of t.split(' ')) {
    const thu = d ? `${d} ${tu}` : tu
    if (d && ctx.measureText(thu).width > rong) {
      ra.push(d)
      d = tu
    } else d = thu
  }
  if (d) ra.push(d)
  return ra
}
/** Chia 1–2 dòng cân nhau để không rơi một chữ lẻ xuống dòng hai. */
function haiDong(ctx: Ctx, t: string, rong: number): string[] {
  if (ctx.measureText(t).width <= rong) return [t]
  // Ưu tiên ngắt sau dấu phẩy cho đúng nhịp câu.
  const phay = t.indexOf(', ')
  if (phay > 0) {
    const hai = [t.slice(0, phay + 1), t.slice(phay + 2)]
    if (hai.every((h) => ctx.measureText(h).width <= rong)) return hai
  }
  const tu = t.split(' ')
  let tot = [t]
  let hon = Infinity
  for (let i = 1; i < tu.length; i++) {
    const a = tu.slice(0, i).join(' ')
    const b = tu.slice(i).join(' ')
    const m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width)
    if (m < hon) {
      hon = m
      tot = [a, b]
    }
  }
  return tot
}
function vang(ctx: Ctx, y: number, h: number) {
  const g = ctx.createLinearGradient(0, y, 0, y + h)
  g.addColorStop(0, '#FFF6D2')
  g.addColorStop(0.55, '#FFD968')
  g.addColorStop(1, '#F0AE2E')
  return g
}
function the(ctx: Ctx, x: number, y: number, w: number, h: number, tieuDe: string) {
  ctx.save()
  ctx.shadowColor = 'rgba(80,50,10,0.12)'
  ctx.shadowBlur = 18
  ctx.shadowOffsetY = 6
  hop(ctx, x, y, w, h, 28)
  ctx.fillStyle = '#FFFFFF'
  ctx.fill()
  ctx.restore()
  chu(ctx, tieuDe, x + 28, y + 48, { w: 600, s: 28, mau: MO })
}
function nhan(ctx: Ctx, muc: MucAnh, phai: number, y: number) {
  const n = NHAN[muc]
  font(ctx, 700, 26)
  const w = ctx.measureText(n.chu).width + 36
  hop(ctx, phai - w, y, w, 46, 23)
  ctx.fillStyle = n.nen
  ctx.fill()
  chu(ctx, n.chu, phai - w / 2, y + 32, { w: 700, s: 26, mau: n.mau, can: 'center' })
}
/** Mặt con giáp trong hình tròn. */
function matTron(ctx: Ctx, img: HTMLImageElement, cx: number, cy: number, r: number, vien: string) {
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = KEM
  ctx.fill()
  ctx.lineWidth = 5
  ctx.strokeStyle = vien
  ctx.stroke()
  ctx.drawImage(img, cx - r * 0.86, cy - r * 0.86, r * 1.72, r * 1.72)
}

export async function veAnhTuoi(canvas: HTMLCanvasElement, d: AnhTuoiDuLieu): Promise<void> {
  const mauChu = 'Hồ sơ tuổi Đinh Mùi ĂÂÊÔƠƯ ' + d.ten
  await Promise.all(
    [`500 28px ${BVP}`, `600 28px ${BVP}`, `700 26px ${BVP}`, `800 44px ${BVP}`, `900 96px ${PF}`].map((f) => document.fonts.load(f, mauChu)),
  )
  const [thu, logo, ...nho] = await Promise.all([
    taiAnh(urlConGiapAnh(d.rigId, 'li_xi')),
    taiAnh(assetUrl('images/logo/logo-leu-bao-happy.svg')),
    ...[...d.hop, d.xung].map((t) => taiAnh(urlConGiapAnh(t.id))),
  ])
  canvas.width = ANH_TUOI_W
  canvas.height = ANH_TUOI_H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Trình duyệt không vẽ được ảnh.')
  const W = ANH_TUOI_W
  const nen = NEN[d.menh.hanh]

  // --- Nền theo mệnh + tia nắng xuân
  const g = ctx.createLinearGradient(0, 0, 0, 860)
  g.addColorStop(0, nen.tren)
  g.addColorStop(1, nen.duoi)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, ANH_TUOI_H)
  const cx = 776
  const cy = 390
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, W, 740)
  ctx.clip()
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.arc(cx, cy, 1200, a, a + Math.PI / 28)
    ctx.closePath()
    ctx.fillStyle = 'rgba(255,255,255,0.045)'
    ctx.fill()
  }
  ctx.restore()

  // --- Đĩa vàng + con giáp
  const r = 232
  ctx.beginPath()
  ctx.arc(cx, cy, r + 18, 0, Math.PI * 2)
  ctx.fillStyle = nen.dia
  ctx.fill()
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.35)'
  ctx.shadowBlur = 40
  ctx.shadowOffsetY = 14
  const dg = ctx.createRadialGradient(cx - 60, cy - 90, 20, cx, cy, r)
  dg.addColorStop(0, '#FFF3C4')
  dg.addColorStop(1, '#F7BE45')
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = dg
  ctx.fill()
  ctx.restore()
  ctx.save()
  ctx.shadowColor = 'rgba(60,20,0,0.35)'
  ctx.shadowBlur = 24
  ctx.shadowOffsetY = 12
  ctx.drawImage(thu, cx - 232, cy - 226, 464, 464)
  ctx.restore()

  // --- Tên và tuổi (cột trái)
  const L = 60
  const rongTen = 440
  chu(ctx, 'HỒ SƠ TUỔI 2027', L, 140, { w: 700, s: 32, mau: '#FFE9AE', sp: 4, rong: rongTen })
  font(ctx, 900, 46, PF)
  // Một từ quá dài (gõ dính liền) thì cắt bằng dấu … để không tràn vào hình.
  const ten = (d.ten || 'Bạn')
    .split(' ')
    .map((tu) => {
      let k = [...tu]
      if (ctx.measureText(tu).width <= rongTen) return tu
      while (k.length > 1 && ctx.measureText(`${k.join('')}…`).width > rongTen) k = k.slice(0, -1)
      return `${k.join('')}…`
    })
    .join(' ')
  let co = 96
  let dong: string[] = []
  for (; co >= 46; co -= 2) {
    font(ctx, 900, co, PF)
    dong = xuongDong(ctx, ten, rongTen)
    if (dong.length <= (co > 70 ? 2 : 3) && dong.every((t) => ctx.measureText(t).width <= rongTen)) break
  }
  const cao = co * 1.45
  let y = 140 + 40 + co * 0.95
  if (dong.length === 1) y += 40
  for (const t of dong) {
    chu(ctx, t, L, y, { w: 900, s: co, f: PF, mau: vang(ctx, y - co, co * 1.1), rong: rongTen, min: 30 })
    y += cao
  }
  y += 4
  hop(ctx, L, y - co * 0.45, 96, 6, 3)
  ctx.fillStyle = '#FFD968'
  ctx.fill()
  y += 78 - co * 0.45
  chu(ctx, `${d.canChi} ${d.namAm}`, L, y, { w: 800, s: 50, mau: '#FFFFFF', rong: rongTen })
  chu(ctx, `${d.tuoiMu} tuổi mụ · Mệnh ${HANH_TEN[d.menh.hanh]}`, L, y + 54, { w: 600, s: 34, mau: '#FFF1CF', rong: rongTen })

  // --- Khung kem
  hop(ctx, 0, 690, W, 1290, 56)
  ctx.fillStyle = KEM
  ctx.fill()
  const X = 48
  const RONG = W - X * 2
  const G = 24
  const cot = (RONG - G) / 2
  const X2 = X + cot + G
  const trong = cot - 56

  // Hàng 1: Mệnh | Sao
  let Y = 734
  the(ctx, X, Y, cot, 220, 'Mệnh ngũ hành')
  chu(ctx, d.menh.ten, X + 28, Y + 114, { w: 800, s: 46, mau: NAVY, rong: trong })
  chu(ctx, d.menh.nghia, X + 28, Y + 168, { w: 500, s: 30, mau: NAVY, rong: trong })
  the(ctx, X2, Y, cot, 220, 'Sao chiếu mệnh')
  if (d.sao.length === 1) {
    const [sao] = d.sao
    nhan(ctx, sao.muc, X2 + cot - 24, Y + 18)
    chu(ctx, sao.ten, X2 + 28, Y + 114, { w: 800, s: 46, mau: NAVY, rong: trong })
    font(ctx, 500, 28)
    haiDong(ctx, sao.ngan, trong).forEach((t, i) => chu(ctx, t, X2 + 28, Y + 158 + i * 36, { w: 500, s: 28, mau: NAVY }))
  } else {
    // Chưa chọn Nam | Nữ: ghi sao của cả hai, mỗi dòng một nhãn
    const rong = trong - 178
    let co = 34
    for (; co > 24; co--) {
      font(ctx, 800, co)
      if (d.sao.every((s) => ctx.measureText(`${s.gioi}: ${s.ten}`).width <= rong)) break
    }
    d.sao.forEach((sao, i) => {
      const y = Y + 112 + i * 64
      nhan(ctx, sao.muc, X2 + cot - 24, y - 34)
      chu(ctx, `${sao.gioi}: ${sao.ten}`, X2 + 28, y, { w: 800, s: co, mau: NAVY, rong })
    })
  }

  // Hàng 2: Thái Tuế | Tam Tai
  Y += 220 + G
  the(ctx, X, Y, cot, 220, 'Thái Tuế')
  nhan(ctx, d.thaiTue.muc, X + cot - 24, Y + 18)
  chu(ctx, d.thaiTue.ten, X + 28, Y + 114, { w: 800, s: 44, mau: NAVY, rong: trong })
  font(ctx, 500, 28)
  haiDong(ctx, d.thaiTue.phu, trong).forEach((t, i) => chu(ctx, t, X + 28, Y + 158 + i * 36, { w: 500, s: 28, mau: NAVY }))
  the(ctx, X2, Y, cot, 220, 'Tam Tai')
  nhan(ctx, d.tamTai.muc, X2 + cot - 24, Y + 18)
  chu(ctx, d.tamTai.ten, X2 + 28, Y + 108, { w: 800, s: 44, mau: NAVY })
  font(ctx, 800, 44)
  const wTen = ctx.measureText(d.tamTai.ten).width
  chu(ctx, d.tamTai.phu, X2 + 28 + wTen + 16, Y + 106, { w: 500, s: 28, mau: MO, rong: trong - wTen - 16, min: 22 })
  const wNam = (trong - 24) / 3
  d.tamTai.nam.forEach((n, i) => {
    const nx = X2 + 28 + i * (wNam + 12)
    const nay = n === 2027
    hop(ctx, nx, Y + 138, wNam, 56, 16)
    ctx.fillStyle = nay ? '#A8231A' : d.tamTai.gap ? '#FCDDD8' : '#EEF1F6'
    ctx.fill()
    chu(ctx, String(n), nx + wNam / 2, Y + 177, { w: 700, s: 30, mau: nay ? '#FFFFFF' : d.tamTai.gap ? '#A8231A' : MO, can: 'center' })
  })

  // Hàng 3: Màu hợp mệnh
  Y += 220 + G
  the(ctx, X, Y, RONG, 212, 'Màu hợp mệnh')
  const o = [...d.mau.banMenh, ...d.mau.tuongSinh]
  const nBan = d.mau.banMenh.length
  const khe = 40
  const buoc = Math.min(150, (RONG - 56 - khe) / o.length)
  const rongBan = Math.max(nBan * buoc, 220)
  o.forEach((m, i) => {
    const mx = X + 28 + (i < nBan ? i * buoc : rongBan + khe + (i - nBan) * buoc) + buoc / 2
    const hex = hexMau(m)
    ctx.beginPath()
    ctx.arc(mx, Y + 112, 40, 0, Math.PI * 2)
    ctx.fillStyle = hex
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = canVienXam(hex) ? '#B9BFCC' : 'rgba(0,0,0,0.08)'
    ctx.stroke()
    chu(ctx, m, mx, Y + 188, { w: 600, s: 26, mau: NAVY, can: 'center', rong: buoc - 6, min: 20 })
  })
  const xVach = X + 28 + rongBan + khe / 2
  ctx.fillStyle = '#E3D9C6'
  ctx.fillRect(xVach - 1, Y + 66, 2, 124)
  chu(ctx, 'Tương sinh', xVach + khe / 2 + 12, Y + 48, { w: 600, s: 28, mau: MO })

  // Hàng 4: Tuổi hợp | Tuổi xung
  Y += 212 + G
  const wHop = Math.round((RONG - G) * 0.72)
  the(ctx, X, Y, wHop, 236, 'Tuổi hợp với bạn')
  const bh = (wHop - 40) / d.hop.length
  d.hop.forEach((t, i) => {
    const tx = X + 20 + bh * (i + 0.5)
    matTron(ctx, nho[i], tx, Y + 120, 50, '#2E9E5B')
    chu(ctx, `${t.ten} · ${t.kieu.toLowerCase()}`, tx, Y + 212, { w: 700, s: 26, mau: NAVY, can: 'center', rong: bh - 8, min: 20 })
  })
  const xx = X + wHop + G
  const wx = RONG - wHop - G
  the(ctx, xx, Y, wx, 236, 'Tuổi xung')
  matTron(ctx, nho[d.hop.length], xx + wx / 2, Y + 120, 50, '#E5483B')
  chu(ctx, d.xung.ten, xx + wx / 2, Y + 212, { w: 700, s: 26, mau: NAVY, can: 'center' })

  // --- Chân ảnh: chỉ logo + lời kêu gọi theo dõi, canh giữa
  const lh = 84
  const lw = (lh * logo.naturalWidth) / logo.naturalHeight || (lh * 1011) / 365
  const loiMoi = 'Theo dõi Lều báo Happy'
  font(ctx, 800, 42)
  const wMoi = ctx.measureText(loiMoi).width
  const x0 = (W - (lw + 32 + wMoi)) / 2
  const giua = 1807
  ctx.drawImage(logo, x0, giua - lh / 2, lw, lh)
  chu(ctx, loiMoi, x0 + lw + 32, giua + 15, { w: 800, s: 42, mau: NAVY })
}
