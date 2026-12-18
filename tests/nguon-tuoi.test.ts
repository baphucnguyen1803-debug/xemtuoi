import { describe, expect, it } from 'vitest'
import {
  dinhDangNgayTruyCap,
  layGiaiThich,
  layLaGi,
  layNguon,
  layNguonGoi,
} from '../src/lib/nguon-tuoi'
import { isDuLieuMau } from '../src/lib/tuoi-data'

describe('nguồn từ data/tuoi-2027.json', () => {
  it('không còn dữ liệu mẫu', () => {
    expect(isDuLieuMau()).toBe(false)
  })

  it('sao chiếu mệnh có tên, link và đối chiếu', () => {
    const g = layNguonGoi('sao_chieu_menh')
    expect(g.chinh[0].ten.length).toBeGreaterThan(0)
    expect(g.chinh[0].link).toMatch(/^https?:\/\//)
    expect(g.doiChieu.length).toBeGreaterThanOrEqual(1)
    expect(g.khacBiet).toBeTruthy()
  })

  it('Thái Tuế gồm nguồn phổ biến và VTC', () => {
    const list = layNguon('thai_tue')
    expect(list.length).toBeGreaterThanOrEqual(2)
    expect(list.some((n) => /VTC/i.test(n.ten))).toBe(true)
  })

  it('Tam Tai có nguồn + đối chiếu', () => {
    const g = layNguonGoi('tam_tai')
    expect(g.chinh[0].link).toMatch(/^https?:\/\//)
    expect(g.doiChieu.length).toBeGreaterThanOrEqual(1)
  })

  it('la_gi không chứa MẪU', () => {
    for (const muc of ['sao_chieu_menh', 'thai_tue', 'tam_tai'] as const) {
      const text = layGiaiThich(muc)
      expect(text).not.toMatch(/MẪU/)
      expect(text.length).toBeGreaterThan(20)
      expect(layLaGi(muc).tieu_de.length).toBeGreaterThan(0)
    }
  })

  it('màu hợp / mệnh / âm lịch có nguồn', () => {
    expect(layNguon('mau_hop').length).toBeGreaterThanOrEqual(1)
    expect(layNguon('menh_nap_am')[0].link).toMatch(/^https?:\/\//)
    expect(layNguon('am_lich')[0].link).toMatch(/^https?:\/\//)
  })

  it('định dạng ngày truy cập DD/MM/YYYY', () => {
    expect(dinhDangNgayTruyCap('2026-12-18')).toBe('18/12/2026')
  })
})
