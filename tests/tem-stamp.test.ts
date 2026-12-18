import { describe, expect, it } from 'vitest'
import { temStampTrenCanvas } from '../src/thiep/veThiep'
import { SAFE } from '../src/thiep/types'

describe('tem-thu stamp trên canvas', () => {
  it('story: vòng tem nằm trong vùng an toàn', () => {
    const w = 1080
    const h = 1920
    const s = temStampTrenCanvas('story', w, h)
    expect(s.cx + s.r).toBeLessThanOrEqual(w - SAFE + 1)
    expect(s.cy - s.r).toBeGreaterThanOrEqual(SAFE - 1)
    expect(s.r).toBeGreaterThan(40)
  })

  it('feed stretch: tâm gần góc trên phải', () => {
    const s = temStampTrenCanvas('feed', 1080, 1350)
    expect(s.cx).toBeGreaterThan(800)
    expect(s.cy).toBeLessThan(250)
  })
})
