import { describe, expect, it } from 'vitest'
import { TOP_SAFE_STORY } from '../src/thiep/veThiep'

describe('topSafe theo nền, khổ story', () => {
  it('chữ bắt đầu dưới phần trang trí', () => {
    expect(TOP_SAFE_STORY['bao-li-xi']).toBe(185)
    expect(TOP_SAFE_STORY['cau-doi']).toBe(330)
    expect(TOP_SAFE_STORY['giao-thua']).toBe(478)
    expect(TOP_SAFE_STORY['kinh-lup']).toBe(322)
    expect(TOP_SAFE_STORY['tem-thu']).toBe(230)
    expect(TOP_SAFE_STORY['troi-xanh-mai-vang']).toBe(330)
  })
})
