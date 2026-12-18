import { describe, expect, it } from 'vitest'
import { danhGiaThaiTue2027 } from '../src/lib/thai-tue'

describe('Thái Tuế 2027 (nguyên tắc không thiên kiến)', () => {
  it('Mùi/Sửu/Tý/Tuất → quan_he từ data, nhãn Xấu', () => {
    const expectQuanHe: Record<string, string> = {
      mui: 'Trực Thái Tuế (năm tuổi)',
      suu: 'Xung Thái Tuế',
      tys: 'Hại Thái Tuế',
      tuat: 'Hình và Phá Thái Tuế',
    }
    for (const id of ['mui', 'suu', 'tys', 'tuat'] as const) {
      const kq = danhGiaThaiTue2027(id)
      expect(kq.tomTat).toBe(expectQuanHe[id])
      expect(kq.quanHe).toBe(expectQuanHe[id])
      expect(kq.nhan).toBe('Xấu')
      expect(kq.mucDo).toBe('xau')
      expect(kq.phamPhoBien).toBe(true)
    }
  })

  it('Thìn → quan_he VTC, nhãn trung tính (không Xấu)', () => {
    const kq = danhGiaThaiTue2027('thin')
    expect(kq.quanHe).toMatch(/Hình Thái Tuế/)
    expect(kq.tomTat).toMatch(/Hình Thái Tuế/)
    expect(kq.nhan).toBe('Trung bình')
    expect(kq.mucDo).toBe('trung_binh')
    expect(kq.phamPhoBien).toBe(false)
    expect(kq.phamTheoVtc).toBe(true)
    expect(kq.giaiThich).toMatch(/VTC/)
    expect(kq.giaiThich).toMatch(/CafeF/)
  })

  it('tuổi khác → Không phạm', () => {
    const kq = danhGiaThaiTue2027('ngo')
    expect(kq.tomTat).toBe('Không phạm')
    expect(kq.nhan).toBe('Tốt')
    expect(kq.mucDo).toBe('tot')
  })
})
