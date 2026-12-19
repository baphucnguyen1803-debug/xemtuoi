import { describe, expect, it } from 'vitest'
import { RIG_IDS } from '../src/lib/rig'
import { HAI_MUI, nhanQuanHe, quanHeVoiMui } from '../src/lib/quan-he-mui'

describe('quan hệ 12 con giáp với năm Mùi', () => {
  it('đủ 12 tuổi có nhãn, không có dấu _', () => {
    expect(RIG_IDS).toHaveLength(12)
    for (const id of RIG_IDS) {
      const nhan = nhanQuanHe(id)
      expect(nhan.length).toBeGreaterThan(0)
      expect(nhan.includes('_')).toBe(false)
    }
  })

  it('Tý → Hại; Tuất → Hình, Phá; Thìn → Hình (chỉ VTC)', () => {
    expect(nhanQuanHe('tys')).toBe('Hại')
    expect(quanHeVoiMui('tys')).toBe('hai')
    expect(HAI_MUI).toContain('tys')
    expect(nhanQuanHe('tuat')).toBe('Hình, Phá (theo phần lớn nguồn)')
    expect(nhanQuanHe('thin')).toBe('Hình (chỉ VTC News ghi)')
  })

  it('nhị hợp / tam hợp / xung đúng data', () => {
    expect(quanHeVoiMui('ngo')).toBe('nhi_hop')
    expect(quanHeVoiMui('mao')).toBe('tam_hop')
    expect(quanHeVoiMui('hoi')).toBe('tam_hop')
    expect(quanHeVoiMui('suu')).toBe('xung')
    expect(quanHeVoiMui('mui')).toBe('ban_than')
  })

  it('đủ nhãn 12 con giáp', () => {
    const mongDoi: Record<(typeof RIG_IDS)[number], string> = {
      tys: 'Hại',
      suu: 'Xung Thái Tuế',
      dan: 'Không xung hợp trực tiếp',
      mao: 'Tam hợp',
      thin: 'Hình (chỉ VTC News ghi)',
      tyr: 'Không xung hợp trực tiếp',
      ngo: 'Nhị hợp',
      mui: 'Trực Thái Tuế (năm tuổi)',
      than: 'Không xung hợp trực tiếp',
      dau: 'Không xung hợp trực tiếp',
      tuat: 'Hình, Phá (theo phần lớn nguồn)',
      hoi: 'Tam hợp',
    }
    for (const id of RIG_IDS) {
      expect(nhanQuanHe(id), id).toBe(mongDoi[id])
    }
  })
})
