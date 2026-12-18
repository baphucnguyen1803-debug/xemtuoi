import { describe, expect, it } from 'vitest'
import { duTuoiMu, saoChieuMenh } from '../src/lib/sao-chieu-menh'
import { tuoiMu } from '../src/lib/amlich'

describe('sao chiếu mệnh', () => {
  it('1990: tuổi mụ 38, dư 2 → nam Thổ Tú, nữ Vân Hớn', () => {
    expect(tuoiMu(1990, 2027)).toBe(38)
    expect(duTuoiMu(38)).toBe(2)
    expect(saoChieuMenh(38, 'nam').ten).toBe('Thổ Tú')
    expect(saoChieuMenh(38, 'nu').ten).toBe('Vân Hớn')
  })

  it('1966: nam Thái Âm, nữ Thái Bạch', () => {
    const t = tuoiMu(1966, 2027)
    expect(saoChieuMenh(t, 'nam').ten).toBe('Thái Âm')
    expect(saoChieuMenh(t, 'nu').ten).toBe('Thái Bạch')
  })

  it('1978: nam Thái Dương, nữ Thổ Tú', () => {
    const t = tuoiMu(1978, 2027)
    expect(saoChieuMenh(t, 'nam').ten).toBe('Thái Dương')
    expect(saoChieuMenh(t, 'nu').ten).toBe('Thổ Tú')
  })
})
