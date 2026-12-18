import { describe, expect, it } from 'vitest'
import {
  canChiNam,
  lunarYearFromBirth,
  rigIdFromLunarYear,
  solarToLunar,
  tetSolarDate,
  tuoiMu,
} from '../src/lib/amlich'

describe('âm lịch Hồ Ngọc Đức (TZ+7)', () => {
  it('Tết Canh Ngọ 1990 là 27/1/1990', () => {
    const tet = tetSolarDate(1990)
    expect(tet).toEqual({ day: 27, month: 1, year: 1990 })
  })

  it('ranh giới Tết 1990: 20/1 → Kỷ Tỵ; 9/2 → Canh Ngọ', () => {
    expect(solarToLunar(20, 1, 1990).year).toBe(1989)
    expect(canChiNam(1989).canChi).toBe('Kỷ Tỵ')
    expect(rigIdFromLunarYear(1989)).toBe('tyr')

    expect(solarToLunar(9, 2, 1990).year).toBe(1990)
    expect(canChiNam(1990).canChi).toBe('Canh Ngọ')
    expect(rigIdFromLunarYear(1990)).toBe('ngo')
  })

  it('Tết Ất Sửu VN 1985 là 21/1/1985; sinh 10/2/1985 → Ất Sửu (không phải Giáp Tý)', () => {
    const tet = tetSolarDate(1985)
    expect(tet).toEqual({ day: 21, month: 1, year: 1985 })
    const lunar = solarToLunar(10, 2, 1985)
    expect(lunar.year).toBe(1985)
    expect(canChiNam(1985).canChi).toBe('Ất Sửu')
    expect(rigIdFromLunarYear(1985)).toBe('suu')
  })

  it('năm Đinh Mùi bắt đầu 6/2/2027 và kết thúc trước Tết 2028 (25/1/2028)', () => {
    expect(tetSolarDate(2027)).toEqual({ day: 6, month: 2, year: 2027 })
    expect(tetSolarDate(2028)).toEqual({ day: 26, month: 1, year: 2028 })
    // Ngày cuối năm Đinh Mùi = ngày trước Tết Mậu Thân 2028
    const truocTet = solarToLunar(25, 1, 2028)
    expect(truocTet.year).toBe(2027)
    expect(canChiNam(2027).canChi).toBe('Đinh Mùi')
  })

  it('tuổi mụ 1990 năm 2027 = 38', () => {
    expect(tuoiMu(1990, 2027)).toBe(38)
  })

  it('lunarYearFromBirth: trước/sau Tết khi không có ngày đủ', () => {
    expect(lunarYearFromBirth({ solarYear: 1990, beforeTet: true })).toBe(1989)
    expect(lunarYearFromBirth({ solarYear: 1990, beforeTet: false })).toBe(1990)
    expect(
      lunarYearFromBirth({ solarYear: 1990, solarMonth: 1, solarDay: 20 }),
    ).toBe(1989)
  })
})

describe('12 ca ranh giới Tết (mỗi con giáp một trước/sau)', () => {
  // Mỗi phần tử: [năm âm, ngày Tết dương dự kiến]
  const cases: Array<{ lunarYear: number; tet: [number, number, number] }> = [
    { lunarYear: 2016, tet: [8, 2, 2016] }, // Bính Thân
    { lunarYear: 2017, tet: [28, 1, 2017] }, // Đinh Dậu
    { lunarYear: 2018, tet: [16, 2, 2018] }, // Mậu Tuất
    { lunarYear: 2019, tet: [5, 2, 2019] }, // Kỷ Hợi
    { lunarYear: 2020, tet: [25, 1, 2020] }, // Canh Tý
    { lunarYear: 2021, tet: [12, 2, 2021] }, // Tân Sửu
    { lunarYear: 2022, tet: [1, 2, 2022] }, // Nhâm Dần
    { lunarYear: 2023, tet: [22, 1, 2023] }, // Quý Mão
    { lunarYear: 2024, tet: [10, 2, 2024] }, // Giáp Thìn
    { lunarYear: 2025, tet: [29, 1, 2025] }, // Ất Tỵ
    { lunarYear: 2026, tet: [17, 2, 2026] }, // Bính Ngọ
    { lunarYear: 2027, tet: [6, 2, 2027] }, // Đinh Mùi
  ]

  for (const { lunarYear, tet } of cases) {
    it(`Tết ${lunarYear}: trước → năm ${lunarYear - 1}, sau → ${lunarYear}`, () => {
      const [d, m, y] = tet
      expect(tetSolarDate(lunarYear)).toEqual({ day: d, month: m, year: y })

      // Ngày trước Tết
      const before = new Date(Date.UTC(y, m - 1, d))
      before.setUTCDate(before.getUTCDate() - 1)
      const bd = before.getUTCDate()
      const bm = before.getUTCMonth() + 1
      const by = before.getUTCFullYear()
      expect(solarToLunar(bd, bm, by).year).toBe(lunarYear - 1)

      expect(solarToLunar(d, m, y).year).toBe(lunarYear)
    })
  }
})
