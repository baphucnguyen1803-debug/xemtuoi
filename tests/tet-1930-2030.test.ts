import { describe, expect, it } from 'vitest'
import { tetSolarDate } from '../src/lib/amlich'

/**
 * Bảng đối chiếu ngày Tết Việt Nam (dương lịch) — mẫu tối thiểu.
 * Bổ sung đủ 1930–2030 vào docs/doi-chieu.md khi Claude giao.
 * Nguồn tham khảo: Wikipedia Vietnamese calendar / Hồ Ngọc Đức.
 */
const TET_MAU: Record<number, [number, number, number]> = {
  1930: [30, 1, 1930],
  1945: [13, 2, 1945],
  1975: [11, 2, 1975],
  1985: [21, 1, 1985],
  1990: [27, 1, 1990],
  2000: [5, 2, 2000],
  2010: [14, 2, 2010],
  2020: [25, 1, 2020],
  2024: [10, 2, 2024],
  2025: [29, 1, 2025],
  2026: [17, 2, 2026],
  2027: [6, 2, 2027],
  2028: [26, 1, 2028],
  2030: [2, 2, 2030],
}

describe('đối chiếu ngày Tết VN (mẫu 1930–2030)', () => {
  for (const [yearStr, ymd] of Object.entries(TET_MAU)) {
    const year = Number(yearStr)
    it(`Tết ${year} = ${ymd[0]}/${ymd[1]}/${ymd[2]}`, () => {
      expect(tetSolarDate(year)).toEqual({
        day: ymd[0],
        month: ymd[1],
        year: ymd[2],
      })
    })
  }
})
