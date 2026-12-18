import { describe, expect, it } from 'vitest'
import { duTuoiMu, saoChieuMenh } from '../src/lib/sao-chieu-menh'
import { tuoiMu } from '../src/lib/amlich'

describe('sao chiếu mệnh (đọc từ data)', () => {
  it('1990: tuổi mụ 38, dư 2 → nam Thổ Tú, nữ Vân Hớn', () => {
    expect(tuoiMu(1990, 2027)).toBe(38)
    expect(duTuoiMu(38)).toBe(2)
    expect(saoChieuMenh(38, 'nam').ten).toBe('Thổ Tú')
    expect(saoChieuMenh(38, 'nu').ten).toBe('Vân Hớn')
  })

  it('Thuỷ Diệu và Vân Hớn xếp Trung bình (theo data.sao)', () => {
    // nam dư 3 = Thuỷ Diệu; nữ dư 2 = Vân Hớn
    const thuyDieu = saoChieuMenh(3, 'nam')
    expect(thuyDieu.ten).toBe('Thuỷ Diệu')
    expect(thuyDieu.mucDo).toBe('trung_binh')
    expect(thuyDieu.nhan).toBe('Trung bình')

    const vanHon = saoChieuMenh(2, 'nu')
    expect(vanHon.ten).toBe('Vân Hớn')
    expect(vanHon.mucDo).toBe('trung_binh')
    expect(vanHon.nhan).toBe('Trung bình')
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
