import { describe, expect, it } from 'vitest'
import { layNguon } from '../src/lib/nguon-tuoi'

describe('nguồn từ data/tuoi-2027.json', () => {
  it('sao chiếu mệnh có tên và link', () => {
    const list = layNguon('sao_chieu_menh')
    expect(list.length).toBeGreaterThanOrEqual(1)
    expect(list[0].ten.length).toBeGreaterThan(0)
    expect(list[0].link).toMatch(/^https?:\/\//)
  })

  it('Thái Tuế gồm nguồn phổ biến và VTC', () => {
    const list = layNguon('thai_tue')
    expect(list.length).toBeGreaterThanOrEqual(2)
    expect(list.some((n) => /VTC/i.test(n.ten))).toBe(true)
  })

  it('Tam Tai có nguồn', () => {
    const list = layNguon('tam_tai')
    expect(list[0].link).toMatch(/^https?:\/\//)
  })
})
