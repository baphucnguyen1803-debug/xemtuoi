import { describe, expect, it } from 'vitest'
import {
  kinhLupTitleBox,
  temChuNamTrongVong,
  temStampTrenCanvas,
  TEM_CHU_DONG,
  TEM_LE_PHAI_STORY,
} from '../src/thiep/veThiep'
import { SAFE } from '../src/thiep/types'

function measure(text: string, fontPx: number): number {
  let w = 0
  for (const ch of [...text]) {
    const code = ch.codePointAt(0) ?? 0
    if (code > 0xffff) w += fontPx * 1.15
    else if (ch === 'W' || ch === 'M') w += fontPx * 0.82
    else if (code > 127) w += fontPx * 0.62
    else w += fontPx * 0.55
  }
  return w
}

describe('tem-thu stamp trên canvas', () => {
  it('story: vòng cách mép phải ≥ 80 px, trong vùng an toàn', () => {
    const w = 1080
    const h = 1920
    const s = temStampTrenCanvas('story', w, h)
    expect(w - (s.cx + s.r + 3)).toBeGreaterThanOrEqual(TEM_LE_PHAI_STORY)
    expect(s.cy - s.r - 3).toBeGreaterThanOrEqual(SAFE - 1)
    expect(s.r).toBeGreaterThan(40)
  })

  it('feed stretch: tâm gần góc trên phải', () => {
    const s = temStampTrenCanvas('feed', 1080, 1350)
    expect(s.cx).toBeGreaterThan(800)
    expect(s.cy).toBeLessThan(250)
  })

  it('chữ 2 dòng đo vừa trong vòng story và feed', () => {
    for (const kho of ['story', 'feed'] as const) {
      const { w, h } = kho === 'story' ? { w: 1080, h: 1920 } : { w: 1080, h: 1350 }
      const stamp = temStampTrenCanvas(kho, w, h)
      const chu = temChuNamTrongVong(stamp.r, measure)
      expect(chu.lines).toEqual([...TEM_CHU_DONG])
      const d = chu.lineGap / 2 + chu.font * 0.55
      const inner = stamp.r - 8
      const chord = 2 * Math.sqrt(inner * inner - d * d)
      for (const line of chu.lines) {
        expect(measure(line, chu.font), `${kho} ${line}`).toBeLessThanOrEqual(chord + 0.5)
      }
    }
  })
})

describe('kinh-lup tiêu đề ngoài vòng', () => {
  it('hộp tiêu đề nằm trên, vòng kính bắt đầu bên dưới', () => {
    const box = kinhLupTitleBox('story', 1080, 1920)
    expect(box.boxY).toBeGreaterThan(200)
    expect(box.boxY + box.boxH).toBeLessThan(1920 * 0.45)
  })
})
