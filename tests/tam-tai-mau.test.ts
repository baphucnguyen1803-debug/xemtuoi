import { describe, expect, it } from 'vitest'
import { chuKyTamTai, danhGiaTamTai } from '../src/lib/tam-tai'
import { mauHopTheoHanh, type NguHanh } from '../src/lib/menh-mau'
import { RIG_IDS } from '../src/lib/rig'

describe('Tam Tai', () => {
  it('Hợi, Mão, Mùi → 2027 là năm Tam Tai cuối', () => {
    for (const id of ['hoi', 'mao', 'mui'] as const) {
      const kq = danhGiaTamTai(id, 2027)
      expect(kq.gapTamTai).toBe(true)
      expect(kq.namTamTai).toEqual([2025, 2026, 2027])
    }
  })

  it('Dần, Ngọ, Tuất → Tam Tai 2028–2030', () => {
    for (const id of ['dan', 'ngo', 'tuat'] as const) {
      const kq2027 = danhGiaTamTai(id, 2027)
      expect(kq2027.gapTamTai).toBe(false)
      expect(kq2027.namTamTai).toEqual([2028, 2029, 2030])
      expect(danhGiaTamTai(id, 2028).gapTamTai).toBe(true)
    }
  })

  it('Thân–Tý–Thìn: chu kỳ sắp tới 2034–2036 (lặp 12 năm)', () => {
    expect(chuKyTamTai(2022, 2027)).toEqual([2034, 2035, 2036])
    for (const id of ['than', 'tys', 'thin'] as const) {
      const kq = danhGiaTamTai(id, 2027)
      expect(kq.gapTamTai).toBe(false)
      expect(kq.namTamTai).toEqual([2034, 2035, 2036])
    }
    expect(danhGiaTamTai('tys', 2035).gapTamTai).toBe(true)
  })

  it('mọi RIG_IDS có nhóm tam hợp', () => {
    for (const id of RIG_IDS) {
      expect(danhGiaTamTai(id).namTamTai).not.toBeNull()
    }
  })
})

describe('màu hợp mệnh (5 hành)', () => {
  const cases: Array<{
    hanh: NguHanh
    banMenh: string[]
    tuongSinh: string[]
    hanChe: string[]
  }> = [
    {
      hanh: 'kim',
      banMenh: ['trắng', 'xám', 'ghi', 'bạc'],
      tuongSinh: ['vàng', 'nâu đất'],
      hanChe: ['đỏ', 'cam', 'hồng', 'tím'],
    },
    {
      hanh: 'tho',
      banMenh: ['vàng', 'nâu đất'],
      tuongSinh: ['đỏ', 'cam', 'hồng', 'tím'],
      hanChe: ['xanh lá'],
    },
    {
      hanh: 'moc',
      banMenh: ['xanh lá'],
      tuongSinh: ['đen', 'xanh dương'],
      hanChe: ['trắng', 'xám', 'ghi', 'bạc'],
    },
    {
      hanh: 'thuy',
      banMenh: ['đen', 'xanh dương'],
      tuongSinh: ['trắng', 'xám', 'ghi', 'bạc'],
      hanChe: ['vàng', 'nâu đất'],
    },
    {
      hanh: 'hoa',
      banMenh: ['đỏ', 'cam', 'hồng', 'tím'],
      tuongSinh: ['xanh lá'],
      hanChe: ['đen', 'xanh dương'],
    },
  ]

  for (const c of cases) {
    it(`mệnh ${c.hanh}`, () => {
      const mau = mauHopTheoHanh(c.hanh)
      expect(mau.banMenh).toEqual(c.banMenh)
      expect(mau.tuongSinh).toEqual(c.tuongSinh)
      expect(mau.hanChe).toEqual(c.hanChe)
    })
  }
})
