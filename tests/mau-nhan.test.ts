import { describe, expect, it } from 'vitest'
import {
  datTuongPhan,
  du3Mau,
  hexToRgb,
  mauNhanChoMau,
  NEN_DAI_DIEN,
  tuongPhan,
  TUONG_PHAN_TOI_THIEU,
} from '../src/thiep/mau-nhan'
import { goiYBangMau, hanhDiaChi, mauCuaBang, namSinhHopLe } from '../src/lib/bang-mau-thiep'
import { RIG_IDS } from '../src/lib/rig'
import { MAU_THIEP_V1 } from '../src/thiep/types'
import { tuoiData } from '../src/lib/tuoi-data'
import { canVienXam } from '../src/lib/mau-swatch'
import type { MauThiepId } from '../src/thiep/types'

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
  }, 30000) // nặng; chạy song song với test trình duyệt có thể quá 5s mặc định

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

  describe('hành Kim: sắc kim loại thay trắng/xám phẳng', () => {
    const hsl = (hex: string) => {
      const [r, g, b] = hexToRgb(hex).map((v) => v / 255)
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      const l = (max + min) / 2
      const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1))
      return { s, l }
    }
    const PHANG = ['#FFFFFF', '#9AA0A6', '#6B7280', '#C0C0C0']

    it('Bản mệnh = vàng kim #D4A537, bạc ánh #C9CED6, đồng #B87333 (cho Thân, Dậu và mệnh Kim theo năm sinh)', () => {
      for (const g of [goiYBangMau('than'), goiYBangMau('dau'), goiYBangMau('mui', 1984)]) {
        expect(g.hanh).toBe('kim')
        const bm = g.bang.find((b) => b.id === 'ban-menh')!
        expect(bm.tenMau).toEqual(['vàng kim', 'bạc ánh', 'đồng'])
        expect(bm.mau).toEqual(['#D4A537', '#C9CED6', '#B87333'])
      }
    })

    it('không bảng nào của Kim có trắng/xám phẳng; màu đầu (vầng, đĩa) là vàng kim bão hoà', () => {
      for (const id of ['than', 'dau'] as const) {
        for (const b of goiYBangMau(id).bang) {
          for (const m of b.mau) expect(PHANG, `${id}/${b.id}`).not.toContain(m.toUpperCase())
          const baoHoa = b.mau.filter((m) => hsl(m).s >= 0.4).length
          expect(baoHoa, `${id}/${b.id} cần ≥ 2 màu bão hoà`).toBeGreaterThanOrEqual(2)
          expect(hsl(b.mau[0]).s, `${id}/${b.id} màu đầu`).toBeGreaterThanOrEqual(0.5)
        }
      }
    })

    it('Thân/Dậu × 3 bảng × 6 mẫu: chữ nhấn đạt ≥ 4.5:1; đĩa và viền giữ sắc ấm (thiệp không xám)', () => {
      for (const id of ['than', 'dau'] as const) {
        for (const b of goiYBangMau(id).bang) {
          for (const mau of Object.keys(NEN_DAI_DIEN) as MauThiepId[]) {
            const n = mauNhanChoMau(b.mau, mau)
            expect(tuongPhan(n.chu, NEN_DAI_DIEN[mau]), `${id}/${b.id}/${mau} chu`).toBeGreaterThanOrEqual(4.5)
            expect(tuongPhan(n.chu2, NEN_DAI_DIEN[mau]), `${id}/${b.id}/${mau} chu2`).toBeGreaterThanOrEqual(4.5)
            // đĩa sau con giáp: sáng → đậm, vẫn thấy sắc (không trắng/xám trung tính)
            expect(hsl(n.dia[1]).s, `${id}/${b.id}/${mau} đĩa`).toBeGreaterThanOrEqual(0.3)
            expect(hsl(n.vien[0]).s, `${id}/${b.id}/${mau} viền`).toBeGreaterThanOrEqual(0.4)
          }
        }
      }
    })

    it('Tương sinh của Kim vẫn theo nguồn (vàng, nâu đất); trang kết quả vẫn hiện màu theo nguồn', () => {
      const ts = goiYBangMau('than').bang.find((b) => b.id === 'tuong-sinh')!
      expect(ts.tenMau).toEqual(['vàng', 'nâu đất'])
      expect(tuoiData.mau_hop.theo_hanh.kim.ban_menh).toEqual(['trắng', 'xám', 'ghi', 'bạc'])
      expect(tuoiData.mau_hop.bang_mau_thiep?.kim?.ghi_chu).toContain('Chủ kênh')
    })

    it('các hành khác không đổi', () => {
      expect(goiYBangMau('ngo').bang[0].tenMau).toEqual(tuoiData.mau_hop.theo_hanh.hoa.ban_menh.slice(0, 3))
      expect(canVienXam('#C9CED6')).toBe(true)
    })
  })
})
