import { existsSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { urlNenThiep, urlThumbMau } from '../src/lib/con-giap-anh'
import { doChoi, hexToRgb, mauNhanChoMau, tuongPhan } from '../src/thiep/mau-nhan'
import { NEN_MOI, NEN_MOI_IDS, type KhoiChu, type NenMoiId } from '../src/thiep/mau-nen-moi'
import { layoutThiepVe, measureGan, type FontKind, type KhoiVe } from '../src/thiep/thiep-ve-layout'
import { THIEP_H, THIEP_W, MAU_THIEP_V1, PHONG_CACH, type MauThiepId } from '../src/thiep/types'
import { goiYBangMau } from '../src/lib/bang-mau-thiep'
import { RIG_IDS } from '../src/lib/rig'

const root = path.resolve(__dirname, '..')

const PHONG_CACH_MONG: Record<MauThiepId, string> = {
  'troi-xanh-mai-vang': 'hien-dai',
  'cau-doi': 'truyen-thong',
  'bao-li-xi': 'truyen-thong',
  'kinh-lup': 'hien-dai',
  'giao-thua': 'sang-trong',
  'tem-thu': 'hien-dai',
  'son-mai': 'truyen-thong',
  'dong-ho': 'truyen-thong',
  'hoi-an': 'sang-trong',
  'gom-lam': 'hien-dai',
  'lua-theu': 'sang-trong',
  'mai-nam-bo': 'hien-dai',
}

describe('cấu hình mẫu thiệp', () => {
  it('mỗi mẫu có phong_cach hợp lệ và cờ moi; 6 mẫu nền mới đều là mới', () => {
    const hopLe = PHONG_CACH.map((p) => p.id)
    expect(MAU_THIEP_V1).toHaveLength(12)
    for (const m of MAU_THIEP_V1) {
      expect(hopLe, m.id).toContain(m.phong_cach)
      expect(m.phong_cach, m.id).toBe(PHONG_CACH_MONG[m.id])
      expect(typeof m.moi, m.id).toBe('boolean')
      expect(m.moi, m.id).toBe(NEN_MOI_IDS.includes(m.id as NenMoiId))
    }
  })

  it('có đủ ba phong cách, mỗi phong cách ít nhất 3 mẫu', () => {
    for (const p of PHONG_CACH) {
      expect(MAU_THIEP_V1.filter((m) => m.phong_cach === p.id).length, p.id).toBeGreaterThanOrEqual(3)
    }
  })
})

describe('ảnh nền và thumbnail mẫu mới', () => {
  it('mẫu nền mới có ảnh nền 1080×1920, dưới 400 KB; không còn ảnh nền khổ Vuông; thumbnail nào cũng có', async () => {
    for (const id of NEN_MOI_IDS) {
      const file = path.join(root, 'public', urlNenThiep(id))
      expect(existsSync(file), file).toBe(true)
      expect(statSync(file).size, file).toBeLessThan(400 * 1024)
      const meta = await sharp(file).metadata()
      expect([meta.width, meta.height], file).toEqual([THIEP_W, THIEP_H])
    }
    for (const m of MAU_THIEP_V1) {
      expect(existsSync(path.join(root, 'public', urlThumbMau(m.id))), m.id).toBe(true)
    }
  })

  it('không còn file nền khổ Vuông (-feed) trong public/nen-thiep', () => {
    const feed = readdirSync(path.join(root, 'public/nen-thiep')).filter((f) => f.includes('feed'))
    expect(feed).toEqual([])
  })

  it('thumbnail chọn mẫu là dải trên của nền, tỉ lệ 3:1 (360×120)', async () => {
    for (const m of MAU_THIEP_V1) {
      const meta = await sharp(path.join(root, 'public', urlThumbMau(m.id))).metadata()
      expect([meta.width, meta.height], m.id).toEqual([360, 120])
    }
  })
})

/** Màu khối chữ → tương phản với nền thật (đo từng điểm ảnh sau khi phủ bảng đỡ chữ). */
type Mau = {
  ten: string
  khoi: (l: ReturnType<typeof layoutThiepVe>) => KhoiVe | null
  mau: (c: KhoiChu) => string
  kind: FontKind
  gian: number
}

const KHOI_CHU: Mau[] = [
  {
    ten: 'dòng trên',
    khoi: (l) => l.eyebrow,
    mau: (c) => c.eyebrowColor,
    kind: 'bvp',
    gian: 0.3,
  },
  {
    ten: 'tiêu đề',
    khoi: (l) => l.title,
    mau: (c) => c.titleColor,
    kind: 'playfair',
    gian: 0,
  },
  {
    ten: 'Gửi…',
    khoi: (l) => l.to,
    mau: (c) => c.toColor,
    kind: 'dancing',
    gian: 0,
  },
  {
    ten: 'lời chúc',
    khoi: (l) => l.wish,
    mau: (c) => c.wishColor,
    kind: 'bvp',
    gian: 0,
  },
  {
    ten: 'chữ ký',
    khoi: (l) => l.from,
    mau: (c) => c.fromColor,
    kind: 'dancing',
    gian: 0,
  },
]

function trongBang(id: NenMoiId, ten: string): boolean {
  return NEN_MOI[id].bangChu !== undefined && ['Gửi…', 'lời chúc', 'chữ ký'].includes(ten)
}

function phu(nen: [number, number, number], rgba: string): [number, number, number] {
  const m = /rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(rgba)!
  const a = Number(m[4])
  return [0, 1, 2].map((i) => nen[i] * (1 - a) + Number(m[i + 1]) * a) as [number, number, number]
}

function hexTu(c: [number, number, number]): string {
  return `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
}

const LOI_NGAN = 'Chúc bố mẹ năm mới mạnh khỏe, bình an và nhiều niềm vui.'
const LOI_180 = [
  ...`${'Năm mới về, con chỉ mong bố mẹ luôn mạnh khỏe, ăn ngon ngủ yên, sáng nào cũng thức dậy với nụ cười và chiều nào cũng có con cháu quây quần bên mâm cơm ấm. '.repeat(2)}`,
]
  .slice(0, 180)
  .join('')
const TEN_40 = [...'Nguyễn Thị Mai Anh Hương Lan Quỳnh Dao thêm chữ'].slice(0, 40).join('')

describe('chữ trên nền mới đủ tương phản (đo trên ảnh nền thật)', () => {
  for (const id of NEN_MOI_IDS) {
    for (const [ten, gui, loiChuc] of [
      ['lời ngắn', 'Bố mẹ', LOI_NGAN],
      ['lời 180 ký tự, tên 40 ký tự', TEN_40, LOI_180],
    ]) {
      it(`${id} · ${ten}: mọi khối chữ ≥ 4.5:1 ở 98% điểm ảnh phía sau`, async () => {
        const w = THIEP_W
        const h = THIEP_H
        const { data } = await sharp(path.join(root, 'public', urlNenThiep(id)))
          .removeAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true })
        const l = layoutThiepVe({
          mau: id,
          gui,
          tu: 'Phúc',
          loiChuc,
          ve1: 'An Khang Thịnh Vượng',
          ve2: 'Vạn Sự Như Ý',
        })
        const cfg = NEN_MOI[id]
        const loi: string[] = []
        for (const k of KHOI_CHU) {
          const b = k.khoi(l)
          if (!b) continue
          const mau = k.mau(cfg.chu)
          // Bề ngang thật của chữ (căn giữa), không phải cả khung: tránh tính cả hoạ tiết ở mép
          const dong = b.lines ?? [b.text ?? '']
          const rong = Math.min(
            b.w,
            Math.max(...dong.map((d) => measureGan(d, b.size, k.kind, b.size * k.gian))),
          )
          const giua = b.x + b.w / 2
          const x0 = Math.max(0, Math.round(giua - rong / 2))
          const x1 = Math.min(w, Math.round(giua + rong / 2))
          const y0 = Math.max(0, Math.round(b.y))
          const y1 = Math.min(h, Math.round(b.y + b.h))
          const tp: number[] = []
          for (let y = y0; y < y1; y += 2) {
            for (let x = x0; x < x1; x += 2) {
              const i = (y * w + x) * 3
              let px: [number, number, number] = [data[i], data[i + 1], data[i + 2]]
              if (cfg.bangChu && trongBang(id, k.ten)) px = phu(px, cfg.bangChu.fill)
              tp.push(tuongPhan(mau, hexTu(px)))
            }
          }
          tp.sort((a, b) => a - b)
          const thap = tp[Math.floor(tp.length * 0.02)]
          if (thap < 4.5) loi.push(`${k.ten} ${mau}: ${thap.toFixed(2)}`)
        }
        expect(loi).toEqual([])
      })
    }
  }
})

describe('màu nhấn theo bảng màu vẫn đạt tương phản trên mẫu nền mới', () => {
  it('chữ nhấn ≥ 4.5:1 với màu nền đại diện, mọi bảng màu × 12 tuổi', () => {
    for (const rig of RIG_IDS) {
      for (const nam of [undefined, 1960, 1984, 2003]) {
        for (const bang of goiYBangMau(rig, nam).bang) {
          for (const id of NEN_MOI_IDS) {
            const nhan = mauNhanChoMau(bang.mau, id)
            const nen = NEN_MOI[id].nenDaiDien
            expect(tuongPhan(nhan.chu, nen), `${rig} ${id} ${bang.id}`).toBeGreaterThanOrEqual(4.5)
            expect(tuongPhan(nhan.chu2, nen), `${rig} ${id} ${bang.id}`).toBeGreaterThanOrEqual(4.5)
          }
        }
      }
    }
  })

  it('nền Hội An là nền tối: chữ sáng; các nền còn lại: chữ tối hơn nền', () => {
    for (const id of NEN_MOI_IDS) {
      const nen = doChoi(NEN_MOI[id].nenDaiDien)
      const chu = doChoi(NEN_MOI[id].chu.titleColor)
      if (id === 'hoi-an') expect(chu).toBeGreaterThan(nen)
      else expect(chu).toBeLessThan(nen)
      void hexToRgb
    }
  })
})
