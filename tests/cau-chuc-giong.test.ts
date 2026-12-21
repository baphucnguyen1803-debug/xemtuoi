import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  cauChucData,
  GIONG_MAC_DINH,
  GIONG_VAN,
  locCauChuc,
  type GiongVan,
} from '../src/lib/cau-chuc'
import {
  layoutThiepChu,
  MAX_LOI,
  MAX_TEN,
  MIN_LOI_FONT,
  wrapLines,
} from '../src/thiep/thiep-chu-layout'
import { KICH_THUOC, MAU_THIEP_V1, SAFE, type MauThiepId } from '../src/thiep/types'

type Cau = { id: string; nhom: string; danh_cho: string; giong: string; noi_dung: string }
const moi = JSON.parse(readFileSync(path.resolve('data/cau-chuc-giong.json'), 'utf8')) as {
  cau_chuc: Cau[]
}

function measure(text: string, fontPx: number, _w: 400 | 700): number {
  let w = 0
  for (const ch of [...text]) {
    const code = ch.codePointAt(0) ?? 0
    if (code > 0xffff) w += fontPx * 1.15
    else if (ch === 'W' || ch === 'M') w += fontPx * 0.82
    else if (code > 127) w += fontPx * 0.62
    else w += fontPx * 0.55
  }
  return w
}

const GIONG_IDS = GIONG_VAN.map((g) => g.id)

describe('thư viện câu chúc theo giọng văn', () => {
  it('gộp: 72 câu cũ (giọng ấm áp) + 108 câu mới, id không trùng', () => {
    expect(moi.cau_chuc).toHaveLength(108)
    expect(cauChucData.cau_chuc).toHaveLength(72 + 108)
    expect(new Set(cauChucData.cau_chuc.map((c) => c.id)).size).toBe(180)
    const cu = cauChucData.cau_chuc.filter((c) => !c.id.startsWith('v2-'))
    expect(cu).toHaveLength(72)
    for (const c of cu) expect(c.giong, c.id).toBe(GIONG_MAC_DINH)
    expect(GIONG_MAC_DINH).toBe('am-ap')
  })

  it('có đúng 3 giọng, mặc định Ấm áp', () => {
    expect(GIONG_VAN.map((g) => g.ten)).toEqual(['Ấm áp', 'Trang trọng', 'Vui vẻ'])
  })

  it('mỗi câu mới dài 126–170 ký tự và không quá giới hạn lời chúc', () => {
    for (const c of moi.cau_chuc) {
      const n = [...c.noi_dung].length
      expect(n, c.id).toBeGreaterThanOrEqual(126)
      expect(n, c.id).toBeLessThanOrEqual(170)
      expect(n, c.id).toBeLessThanOrEqual(MAX_LOI)
    }
    expect(MAX_LOI).toBe(180)
  })

  it('mỗi tổ hợp người nhận × giọng có ≥ 3 câu', () => {
    const danhChoAll = Object.keys(cauChucData.danh_cho)
    const coCau = new Set(cauChucData.cau_chuc.map((c) => c.danh_cho))
    expect(coCau.size).toBeGreaterThanOrEqual(12)
    for (const dc of danhChoAll) {
      for (const g of GIONG_IDS) {
        const n = cauChucData.cau_chuc.filter((c) => c.danh_cho === dc && c.giong === g).length
        expect(n, `${dc} × ${g}`).toBeGreaterThanOrEqual(3)
      }
    }
  })

  it('mỗi nhóm × giọng có ≥ 3 câu và khóa giọng khớp danh sách', () => {
    for (const n of cauChucData.nhom) {
      for (const g of GIONG_IDS) {
        const ds = locCauChuc({ nhomId: n.id, giong: g as GiongVan })
        expect(ds.length, `${n.id} × ${g}`).toBeGreaterThanOrEqual(3)
        for (const c of ds) expect(c.giong).toBe(g)
      }
    }
  })

  it('đổi giọng thì danh sách đổi (không câu nào trùng giữa các giọng)', () => {
    for (const n of cauChucData.nhom) {
      const ids = GIONG_IDS.map((g) => new Set(locCauChuc({ nhomId: n.id, giong: g }).map((c) => c.id)))
      for (let i = 0; i < ids.length; i++)
        for (let j = i + 1; j < ids.length; j++) {
          for (const id of ids[i]) expect(ids[j].has(id)).toBe(false)
        }
    }
  })
})

describe('câu 180 ký tự + tên 40 ký tự: vẽ không tràn', () => {
  const TEN_40 = 'Ông bà nội ngoại và cả đại gia đình yêu!'
  const dai = cauChucData.cau_chuc.reduce((a, b) => (a.noi_dung.length >= b.noi_dung.length ? a : b)).noi_dung
  const L180 = (dai + ' Chúc cả nhà năm mới vui khỏe, bình an và thật nhiều niềm vui bên nhau mãi nhé.')
    .slice(0, 180)
    .trim()

  it('dữ liệu thử đúng cỡ', () => {
    expect([...TEN_40]).toHaveLength(MAX_TEN)
    expect([...L180].length).toBeGreaterThanOrEqual(175)
    expect([...L180].length).toBeLessThanOrEqual(MAX_LOI)
  })

  for (const mau of MAU_THIEP_V1.filter((m) => m.id !== 'cau-doi')) {
    for (const kho of ['story', 'feed'] as const) {
      it(`${mau.id} / ${kho}: hiện đủ chữ, cỡ ≥ ${MIN_LOI_FONT[kho]}px, trong vùng an toàn`, () => {
        const layout = layoutThiepChu({
          kho,
          mau: mau.id as MauThiepId,
          gui: TEN_40,
          tu: TEN_40,
          loiChuc: L180,
          measure,
        })
        const { w, h } = KICH_THUOC[kho]
        expect(layout.loiQuaDai).toBe(false)
        expect(layout.loiSize).toBeGreaterThanOrEqual(kho === 'story' ? 36 : 32)
        const full = wrapLines(L180, layout.textW, layout.loiSize, measure, 0)
        expect(layout.loiLines).toEqual(full)
        expect(layout.textBlockBottom).toBeLessThanOrEqual(layout.textBottomLimit + 0.5)
        expect(layout.textBlockTop).toBeGreaterThanOrEqual(layout.contentInset.top - 1)
        expect(layout.textX).toBeGreaterThanOrEqual(SAFE)
        expect(layout.textX + layout.textW).toBeLessThanOrEqual(w - SAFE + 1)
        expect(layout.textBlockBottom).toBeLessThanOrEqual(h - SAFE - 140 + 8)
        for (const line of layout.loiLines) {
          expect(measure(line, layout.loiSize, 400)).toBeLessThanOrEqual(layout.textW + 1)
        }
      })
    }
  }

  it('mọi câu trong thư viện hiện đủ ở 6 mẫu × 2 khổ (không bị cắt)', () => {
    for (const c of cauChucData.cau_chuc) {
      for (const mau of MAU_THIEP_V1.filter((m) => m.id !== 'cau-doi')) {
        for (const kho of ['story', 'feed'] as const) {
          const l = layoutThiepChu({
            kho,
            mau: mau.id as MauThiepId,
            gui: 'Bố mẹ',
            tu: 'Con',
            loiChuc: c.noi_dung,
            measure,
          })
          expect(l.loiQuaDai, `${c.id} ${mau.id}/${kho}`).toBe(false)
          expect(l.loiSize, `${c.id} ${mau.id}/${kho}`).toBeGreaterThanOrEqual(MIN_LOI_FONT[kho])
        }
      }
    }
  })
})
