import { describe, expect, it } from 'vitest'
import { nhomTuTenNguoiNhan } from '../src/lib/nhom-theo-ten'

describe('nhóm lời chúc theo tên người nhận', () => {
  it('bảng xưng hô có dấu, không nhầm khi bỏ dấu', () => {
    const bang: Array<[string, string | null]> = [
      ['Bà xã', 'vo-chong-nguoi-yeu'],
      ['Ông xã', 'vo-chong-nguoi-yeu'],
      ['Bạn Châu', 'anh-chi-em-ban-be'],
      ['Chị Châu', 'anh-chi-em-ban-be'],
      ['Anh Hai', 'anh-chi-em-ban-be'],
      ['Chị Lan', 'anh-chi-em-ban-be'],
      ['Cô Ba', null],
      ['Chú Tư', null],
      ['Anh Mã', 'anh-chi-em-ban-be'],
      ['Má', 'ong-ba-bo-me'],
      ['Em Bé', 'anh-chi-em-ban-be'],
      ['Sếp', 'sep-dong-nghiep'],
      ['Anh Sếp', 'sep-dong-nghiep'],
      ['Cháu Bin', 'con-chau'],
      ['Con trai', 'con-chau'],
      ['Mẹ chồng', 'ong-ba-bo-me'],
      ['Gia đình Bác Hai', null],
    ]
    for (const [ten, nhom] of bang) {
      expect(nhomTuTenNguoiNhan(ten), ten).toBe(nhom)
    }
  })

  it('chỉ bỏ dấu khi cả chuỗi không có dấu', () => {
    expect(nhomTuTenNguoiNhan('Sep')).toBe('sep-dong-nghiep')
    expect(nhomTuTenNguoiNhan('Ba xa')).toBe('vo-chong-nguoi-yeu')
    expect(nhomTuTenNguoiNhan('Bố mẹ')).toBe('ong-ba-bo-me')
    expect(nhomTuTenNguoiNhan('Em yêu')).toBe('vo-chong-nguoi-yeu')
  })
})
