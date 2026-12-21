import { describe, expect, it } from 'vitest'
import {
  datTuongPhan,
  du3Mau,
  mauNhanChoMau,
  NEN_DAI_DIEN,
  tuongPhan,
  TUONG_PHAN_TOI_THIEU,
} from '../src/thiep/mau-nhan'
import { goiYBangMau, hanhDiaChi, mauCuaBang, namSinhHopLe } from '../src/lib/bang-mau-thiep'
import { RIG_IDS } from '../src/lib/rig'
import { MAU_THIEP_V1 } from '../src/thiep/types'
import { tuoiData } from '../src/lib/tuoi-data'

describe('tương phản màu nhấn', () => {
  it('tính đúng tỉ lệ WCAG', () => {
    expect(tuongPhan('#000000', '#FFFFFF')).toBeCloseTo(21, 1)
    expect(tuongPhan('#1F3A68', '#FFFFFF')).toBeCloseTo(11.3, 0)
  })

  it('màu đã đạt thì giữ nguyên, chưa đạt thì chỉnh cho đạt', () => {
    expect(datTuongPhan('#1F3A68', '#FFFFFF')).toBe('#1F3A68')
    const vang = datTuongPhan('#F2C230', '#95D8FC')
    expect(tuongPhan(vang, '#95D8FC')).toBeGreaterThanOrEqual(TUONG_PHAN_TOI_THIEU)
    const den = datTuongPhan('#1F1F1F', '#1B366C')
    expect(tuongPhan(den, '#1B366C')).toBeGreaterThanOrEqual(TUONG_PHAN_TOI_THIEU)
  })

  it('mọi bảng màu × 12 tuổi × 6 mẫu: chữ nhấn đạt ≥ 4.5:1 với nền', () => {
    for (const rig of RIG_IDS) {
      for (const nam of [undefined, 1960, 1975, 1984, 1990, 2003]) {
        for (const bang of goiYBangMau(rig, nam).bang) {
          for (const m of MAU_THIEP_V1) {
            const nhan = mauNhanChoMau(bang.mau, m.id)
            const nen = NEN_DAI_DIEN[m.id]
            expect(tuongPhan(nhan.chu, nen), `${rig} ${nam} ${bang.id} ${m.id}`).toBeGreaterThanOrEqual(4.5)
            expect(tuongPhan(nhan.chu2, nen), `${rig} ${nam} ${bang.id} ${m.id}`).toBeGreaterThanOrEqual(4.5)
          }
        }
      }
    }
  })

  it('du3Mau luôn ra 3 màu', () => {
    expect(du3Mau(['#2E9E5B'])).toHaveLength(3)
    expect(du3Mau(['#2E9E5B', '#1F1F1F', '#2F6FD6', '#FFFFFF'])).toEqual(['#2E9E5B', '#1F1F1F', '#2F6FD6'])
  })
})

describe('bảng màu gợi ý theo tuổi', () => {
  it('hành theo địa chi đọc từ data, đủ 12 con giáp, có nguồn', () => {
    const doc = Object.fromEntries(RIG_IDS.map((r) => [r, hanhDiaChi(r)]))
    expect(doc).toEqual({
      tys: 'thuy', hoi: 'thuy', dan: 'moc', mao: 'moc', tyr: 'hoa', ngo: 'hoa',
      than: 'kim', dau: 'kim', thin: 'tho', tuat: 'tho', suu: 'tho', mui: 'tho',
    })
    const nguon = tuoiData.ngu_hanh_dia_chi.nguon
    expect(nguon.length).toBeGreaterThanOrEqual(2)
    for (const n of nguon) expect(n.link).toMatch(/^https:\/\//)
    const tong = Object.values(tuoiData.ngu_hanh_dia_chi.theo_hanh).flat()
    expect(new Set(tong).size).toBe(12)
  })

  it('3 bảng Bản mệnh, Tương sinh, Kết hợp lấy màu từ data', () => {
    const goiY = goiYBangMau('ngo')
    expect(goiY.hanh).toBe('hoa')
    expect(goiY.bang.map((b) => b.ten)).toEqual(['Bản mệnh', 'Tương sinh', 'Kết hợp'])
    const ma = tuoiData.mau_hop.ma_mau_hien_thi
    expect(goiY.bang[0].tenMau).toEqual(tuoiData.mau_hop.theo_hanh.hoa.ban_menh.slice(0, 3))
    expect(goiY.bang[0].mau).toEqual(goiY.bang[0].tenMau.map((t) => ma[t]))
    expect(goiY.bang[1].tenMau).toEqual(tuoiData.mau_hop.theo_hanh.hoa.tuong_sinh.slice(0, 3))
    for (const b of goiY.bang) expect(b.mau).toHaveLength(3)
  })

  it('có năm sinh thì theo mệnh nạp âm', () => {
    const goiY = goiYBangMau('mui', 1984)
    expect(goiY.theo).toBe('Theo mệnh Hải Trung Kim')
    expect(goiY.hanh).toBe('kim')
    expect(goiYBangMau('mui').theo).toBe('Theo tuổi Mùi · hành Thổ')
  })

  it('năm sinh hợp lệ', () => {
    expect(namSinhHopLe('1990')).toBe(1990)
    expect(namSinhHopLe('199')).toBeNull()
    expect(namSinhHopLe('1800')).toBeNull()
    expect(namSinhHopLe('abcd')).toBeNull()
  })

  it('Màu gốc không đổi màu thiệp', () => {
    expect(mauCuaBang('goc', 'mui')).toBeUndefined()
    expect(mauCuaBang('ket-hop', 'mui')).toHaveLength(3)
  })
})
