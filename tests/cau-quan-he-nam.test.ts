import { describe, expect, it } from 'vitest'
import { cauQuanHeNamThuong } from '../src/lib/menh-mau'

describe('câu quan hệ ngũ hành viết thường', () => {
  it('Thổ khắc Thuỷ', () => {
    const s = cauQuanHeNamThuong('tho')
    expect(s).toMatch(/Thổ khắc Thuỷ/)
    expect(s).toMatch(/mệnh của bạn khắc mệnh năm 2027/)
  })

  it('cùng hành Thuỷ', () => {
    expect(cauQuanHeNamThuong('thuy')).toMatch(/cùng hành/)
  })
})
