import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { RIG_IDS } from '../src/lib/rig'
import { NHAN_QUAN_HE, nhanQuanHe, quanHeVoiMui } from '../src/lib/quan-he-mui'
import { NHAN_QUAN_HE_NAM, nhanQuanHeNam, type QuanHeNam } from '../src/lib/menh-mau'

describe('nhãn quan hệ tiếng Việt', () => {
  it('nhanQuanHe không in id thô (không có dấu _)', () => {
    for (const id of RIG_IDS) {
      const nhan = nhanQuanHe(id)
      expect(nhan.includes('_'), `${id} → ${nhan}`).toBe(false)
      expect(nhan.length).toBeGreaterThan(0)
    }
    expect(NHAN_QUAN_HE[quanHeVoiMui('ngo')]).toBe('Nhị hợp')
  })

  it('mọi LoaiQuanHe có nhãn tiếng Việt không có _', () => {
    for (const [key, nhan] of Object.entries(NHAN_QUAN_HE)) {
      expect(nhan.includes('_'), `${key} → ${nhan}`).toBe(false)
      expect(nhan.length).toBeGreaterThan(0)
    }
    expect(NHAN_QUAN_HE.nhi_hop).toBe('Nhị hợp')
    expect(NHAN_QUAN_HE.tam_hop).toBe('Tam hợp')
    expect(NHAN_QUAN_HE.xung).toBe('Xung')
    expect(NHAN_QUAN_HE.hai).toBe('Hại')
  })

  it('nhanQuanHeNam không có dấu _', () => {
    const keys = Object.keys(NHAN_QUAN_HE_NAM) as QuanHeNam[]
    for (const k of keys) {
      const nhan = nhanQuanHeNam(k)
      expect(nhan.includes('_'), `${k} → ${nhan}`).toBe(false)
    }
  })

  it('ManXemThem chỉ hiện nhãn qua nhanQuanHe / cauQuanHeNamThuong (quét text không có _)', () => {
    const src = [
      readFileSync(path.resolve('src/screens/ManXemThem.tsx'), 'utf8'),
      readFileSync(path.resolve('src/components/BanDungODau.tsx'), 'utf8'),
    ].join('\n')
    expect(src.includes('quanHeDoiThuong(')).toBe(true)
    expect(readFileSync(path.resolve('src/lib/ban-va-nam-de.ts'), 'utf8')).toContain('quanHeVoiMui(')
    // Không in thẳng id thô vào JSX (ví dụ nhi_hop / tam_hop / sinh_ra)
    const forbidden = [
      'nhi_hop',
      'tam_hop',
      'ban_than',
      'bi_khac',
      'sinh_ra',
    ]
    for (const id of forbidden) {
      // Cho phép trong import type/identifier name; cấm chuỗi hiển thị literal
      expect(src.includes(`"${id}"`) || src.includes(`'${id}'`), `literal ${id}`).toBe(false)
      expect(src.includes(`>${id}<`), `text node ${id}`).toBe(false)
      expect(src.includes(`{${id}}`), `expr ${id}`).toBe(false)
    }
    // Quét mọi nhãn đã export: không có _
    for (const nhan of [...Object.values(NHAN_QUAN_HE), ...Object.values(NHAN_QUAN_HE_NAM)]) {
      expect(nhan.includes('_'), nhan).toBe(false)
    }
  })
})
