import { describe, expect, it } from 'vitest'

/** Logic parse giống ManKetQua / ManXemThem */
function parseGioi(raw: string | null): 'nam' | 'nu' | null {
  if (raw === 'nam' || raw === 'nu') return raw
  return null
}

describe('gioi query param', () => {
  it('chỉ nhận nam/nu; khác → chưa chọn', () => {
    expect(parseGioi('nam')).toBe('nam')
    expect(parseGioi('nu')).toBe('nu')
    expect(parseGioi(null)).toBeNull()
    expect(parseGioi('')).toBeNull()
    expect(parseGioi('khac')).toBeNull()
    expect(parseGioi('Nam')).toBeNull()
  })
})
