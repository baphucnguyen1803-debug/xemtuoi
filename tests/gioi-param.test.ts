import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { CANH_BAO_LINK_SAI } from '../src/thiep/thiep-chu-layout'

/** Logic parse giống ManKetQua / ManXemThem */
function parseGioi(raw: string | null): 'nam' | 'nu' | null {
  if (raw === 'nam' || raw === 'nu') return raw
  return null
}

describe('gioi query param + link kết quả sai', () => {
  it('chỉ nhận nam/nu; khác → chưa chọn', () => {
    expect(parseGioi('nam')).toBe('nam')
    expect(parseGioi('nu')).toBe('nu')
    expect(parseGioi(null)).toBeNull()
    expect(parseGioi('')).toBeNull()
    expect(parseGioi('khac')).toBeNull()
    expect(parseGioi('Nam')).toBeNull()
  })

  it('ManKetQua và ManXemThem dùng cùng câu báo LinkKetQuaSai', () => {
    const kq = readFileSync(path.resolve('src/screens/ManKetQua.tsx'), 'utf8')
    const xt = readFileSync(path.resolve('src/screens/ManXemThem.tsx'), 'utf8')
    expect(kq.includes('LinkKetQuaSai')).toBe(true)
    expect(xt.includes('LinkKetQuaSai')).toBe(true)
    expect(CANH_BAO_LINK_SAI).toContain('Link không hợp lệ')
    expect(CANH_BAO_LINK_SAI).toContain('năm sinh')
    const linkComp = readFileSync(path.resolve('src/components/LinkKetQuaSai.tsx'), 'utf8')
    expect(linkComp.includes('to="/nam-sinh"')).toBe(true)
  })
})
