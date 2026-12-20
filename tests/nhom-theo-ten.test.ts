import { describe, expect, it } from 'vitest'
import { nhomTuTenNguoiNhan } from '../src/lib/nhom-theo-ten'

describe('nhóm lời chúc theo tên người nhận', () => {
  it('khớp từ, không dấu', () => {
    expect(nhomTuTenNguoiNhan('Sếp')).toBe('sep-dong-nghiep')
    expect(nhomTuTenNguoiNhan('Sep')).toBe('sep-dong-nghiep')
    expect(nhomTuTenNguoiNhan('Bố mẹ')).toBe('ong-ba-bo-me')
    expect(nhomTuTenNguoiNhan('Em yêu')).toBe('vo-chong-nguoi-yeu')
    expect(nhomTuTenNguoiNhan('Cháu Bin')).toBe('con-chau')
    expect(nhomTuTenNguoiNhan('Anh yêu')).toBe('vo-chong-nguoi-yeu')
    expect(nhomTuTenNguoiNhan('Chị em')).toBe('anh-chi-em-ban-be')
    expect(nhomTuTenNguoiNhan('Lan')).toBeNull()
  })
})
